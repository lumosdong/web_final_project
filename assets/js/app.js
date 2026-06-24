const { createApp } = Vue;

createApp({
  data() {
    return {
      currentView: "home",
      navViews: [
        { key: "home", label: "首页" },
        { key: "posts", label: "文章" },
        { key: "admin", label: "创作" },
        { key: "profile", label: "我的" },
      ],
      user: null,
      authMode: "login",
      posts: [],
      categories: [],
      comments: [],
      favorites: [],
      likes: [],
      activePost: null,
      activeAuthor: null,
      filters: {
        keyword: "",
        categoryId: "",
      },
      authForm: {
        username: "",
        password: "",
        confirmPassword: "",
      },
      postForm: {
        id: null,
        title: "",
        category_id: "",
        summary: "",
        content: "",
      },
      categoryForm: {
        name: "",
      },
      commentForm: {
        content: "",
      },
      profileForm: {
        username: "",
        avatar: "",
        bio: "",
      },
      profileEditorOpen: false,
      errors: {
        auth: "",
        post: "",
        category: "",
        comment: "",
        bio: "",
      },
      lastVisitedLabel: "首页",
      cubeRotation: {
        x: -16,
        y: 28,
      },
      cubeVelocity: {
        x: 0.1,
        y: 0.28,
      },
      cubeInteraction: {
        dragging: false,
        lastX: 0,
        lastY: 0,
      },
      particleState: {
        ctx: null,
        rafId: null,
        particles: [],
        pointer: { x: window.innerWidth * 0.5, y: window.innerHeight * 0.35 },
      },
    };
  },
  computed: {
    isAdmin() {
      return this.user?.role === "admin";
    },
    canManageCategories() {
      return this.isAdmin;
    },
    visibleNavViews() {
      return this.navViews.filter((view) => this.canAccessView(view.key));
    },
    //搜索功能
    filteredPosts() {
      return this.posts.filter((post) => {
        //关键词匹配
        const matchesKeyword =
          !this.filters.keyword ||
          post.title.includes(this.filters.keyword) ||
          post.summary.includes(this.filters.keyword);
        //分类匹配
        const matchesCategory =
          !this.filters.categoryId || String(post.category_id) === this.filters.categoryId;
        return matchesKeyword && matchesCategory;
      });
    },
    metrics() {
      const totalComments = this.posts.reduce(
        (sum, post) => sum + Number(post.comment_count || 0),
        0
      );
      return [
        {
          label: "文章总数",
          value: this.formatCount(this.posts.length),
          note: "持续记录灵感、经验与正在发生的故事",
        },
        {
          label: "分类总数",
          value: this.formatCount(this.categories.length),
          note: "用清晰主题整理内容，方便按兴趣阅读",
        },
        {
          label: "评论总数",
          value: this.formatCount(totalComments),
          note: "每一次回应，都是内容被看见的回声",
        },
      ];
    },
    userPostCount() {
      if (!this.user) {
        return 0;
      }
      return this.posts.filter((post) => Number(post.user_id) === Number(this.user.id)).length;
    },
    favoritePosts() {
      if (!this.favorites.length) {
        return [];
      }
      const ids = new Set(this.favorites.map((item) => Number(item.post_id)));
      return this.posts.filter((post) => ids.has(Number(post.id)));
    },
    likedPosts() {
      if (!this.likes.length) {
        return [];
      }
      const ids = new Set(this.likes.map((item) => Number(item.post_id)));
      return this.posts.filter((post) => ids.has(Number(post.id)));
    },
    myPosts() {
      if (!this.user) {
        return [];
      }
      return this.posts.filter((post) => Number(post.user_id) === Number(this.user.id));
    },
    manageablePosts() {
      if (!this.user) {
        return [];
      }
      if (this.isAdmin) {
        return this.posts;
      }
      return this.myPosts;
    },
    authorPosts() {
      if (!this.activeAuthor) {
        return [];
      }
      return this.posts.filter((post) => Number(post.user_id) === Number(this.activeAuthor.id));
    },
    cubeStyle() {
      return {
        transform: `translateZ(0) rotateX(${this.cubeRotation.x}deg) rotateY(${this.cubeRotation.y}deg)`,
      };
    },
  },
  mounted() {
    this.restoreSession();
    this.fetchCategories();
    this.fetchPosts();
    this.initParticles();
    this.animateCube();
    window.addEventListener("resize", this.handleResize);
    window.addEventListener("pointermove", this.handlePointerMove);
    window.addEventListener("pointerup", this.stopCubeDrag);
    this.setEditorHtml("");
  },
  beforeUnmount() {
    window.removeEventListener("resize", this.handleResize);
    window.removeEventListener("pointermove", this.handlePointerMove);
    window.removeEventListener("pointerup", this.stopCubeDrag);
    if (this.particleState.rafId) {
      cancelAnimationFrame(this.particleState.rafId);
    }
  },
  methods: {
    getSessionId() {
      return sessionStorage.getItem("novablog_session_id") || "";
    },
    setSessionId(sessionId) {
      if (sessionId) {
        sessionStorage.setItem("novablog_session_id", sessionId);
      }
    },
    canAccessView(view) {
      if (view === "admin") {
        return !!this.user;
      }
      if (view === "profile") {
        return !!this.user;
      }
      return true;
    },
    switchView(view) {
      if ((view === "admin" || view === "profile") && !this.user) {
        this.currentView = "auth";
        return;
      }
      this.currentView = view;
      this.lastVisitedLabel = this.getViewLabel(view);
      if (view === "posts") {
        this.fetchPosts();
      }
      if (view === "admin" || view === "profile") {
        this.fetchCategories();
        this.fetchPosts();
        this.fetchFavorites();
        if (view === "admin") {
          this.$nextTick(() => this.setEditorHtml(this.postForm.content || ""));
        }
        if (view === "profile" && this.user) {
          this.profileForm.username = this.user.username || "";
          this.profileForm.avatar = this.user.avatar || "";
          this.profileForm.bio = this.user.bio || "";
          this.profileEditorOpen = false;
        }
      }
    },
    async apiGet(url, params = {}) {
      const headers = {};
      const sessionId = this.getSessionId();
      if (sessionId) {
        headers["X-Session-Id"] = sessionId;
      }
      const response = await axios.get(url, { params, withCredentials: true, headers });
      this.setSessionId(response.data?.session_id);
      return response.data;
    },
    async apiPost(url, payload = {}) {
      const headers = {};
      const sessionId = this.getSessionId();
      if (sessionId) {
        headers["X-Session-Id"] = sessionId;
      }
      const response = await axios.post(url, payload, { withCredentials: true, headers });
      this.setSessionId(response.data?.session_id);
      return response.data;
    },
    async fetchPosts() {
      try {
        const data = await this.apiGet("api/posts.php");
        this.posts = data.posts || [];
      } catch (error) {
        console.error(error);
      }
    },
    async fetchCategories() {
      try {
        const data = await this.apiGet("api/categories.php");
        this.categories = data.categories || [];
      } catch (error) {
        console.error(error);
      }
    },
    async fetchComments(postId) {
      try {
        const data = await this.apiGet("api/comments.php", { post_id: postId });
        this.comments = data.comments || [];
      } catch (error) {
        console.error(error);
      }
    },
    async fetchFavorites() {
      if (!this.user) {
        this.favorites = [];
        this.likes = [];
        return;
      }
      try {
        const data = await this.apiGet("api/favorites.php");
        this.favorites = data.favorites || [];
        const likesData = await this.apiGet("api/likes.php");
        this.likes = likesData.likes || [];
      } catch (error) {
        console.error(error);
      }
    },
    async restoreSession() {
      try {
        if (!this.getSessionId()) {
          const bootstrap = await axios.get("api/user.php", {
            withCredentials: true,
            headers: { "X-Create-Session": "1" },
          });
          this.setSessionId(bootstrap.data?.session_id);
        }
        const data = await this.apiGet("api/user.php");
        if (data.user) {
          this.user = data.user;
          this.profileForm.username = this.user.username || "";
          this.profileForm.avatar = this.user.avatar || "";
          this.profileForm.bio = this.user.bio || "";
          this.fetchFavorites();
        } else {
          this.user = null;
          this.profileForm.username = "";
          this.profileForm.avatar = "";
          this.profileForm.bio = "";
          this.favorites = [];
          this.likes = [];
        }
      } catch (error) {
        console.error(error);
      }
    },
    validateAuth() {
      if (this.authForm.username.length < 3) {
        return "用户名至少 3 个字符。";
      }
      if (this.authForm.password.length < 6) {
        return "密码至少 6 位。";
      }
      if (this.authMode === "register" && this.authForm.password !== this.authForm.confirmPassword) {
        return "两次输入的密码不一致。";
      }
      return "";
    },
    async submitAuth() {
      this.errors.auth = this.validateAuth();
      if (this.errors.auth) {
        return;
      }
      try {
        const endpoint = this.authMode === "login" ? "api/login.php" : "api/register.php";
        const data = await this.apiPost(endpoint, {
          username: this.authForm.username,
          password: this.authForm.password,
        });
        if (!data.success) {
          this.errors.auth = data.message || "操作失败，请稍后重试。";
          return;
        }
        this.user = data.user;
        this.profileForm.username = this.user.username || "";
        this.profileForm.avatar = this.user.avatar || "";
        this.profileForm.bio = this.user.bio || "";
        this.authForm = { username: "", password: "", confirmPassword: "" };
        this.fetchFavorites();
        this.switchView(this.user.role === "admin" ? "admin" : "profile");
      } catch (error) {
        this.errors.auth = error?.response?.data?.message || "无法连接后端接口，请检查 PHP 服务是否启动。";
      }
    },
    toggleAuthMode() {
      this.authMode = this.authMode === "login" ? "register" : "login";
      this.errors.auth = "";
    },
    async logout() {
      try {
        await this.apiPost("api/logout.php");
      } catch (error) {
        console.error(error);
      }
      this.user = null;
      this.favorites = [];
      this.likes = [];
      this.profileForm.username = "";
      this.profileForm.avatar = "";
      this.profileForm.bio = "";
      this.profileEditorOpen = false;
      sessionStorage.removeItem("novablog_session_id");
      this.switchView("home");
    },
    async switchAccount() {
      await this.logout();
      this.currentView = "auth";
      this.authMode = "login";
      this.errors.auth = "";
    },
    validatePost() {
      if (!this.postForm.title) {
        return "文章标题不能为空。";
      }
      if (!this.postForm.category_id) {
        return "请选择文章分类。";
      }
      if (!this.postForm.summary) {
        return "请填写文章摘要。";
      }
      if (this.postForm.content.length < 20) {
        return "正文内容至少 20 个字符。";
      }
      return "";
    },
    async submitPost() {
      this.errors.post = this.validatePost();
      if (this.errors.post) {
        return;
      }
      try {
        const endpoint = this.postForm.id ? "api/post_update.php" : "api/post_create.php";
        const data = await this.apiPost(endpoint, this.postForm);
        if (!data.success) {
          this.errors.post = data.message || "保存失败。";
          return;
        }
        this.resetPostForm();
        this.fetchPosts();
      } catch (error) {
        this.errors.post =
          error?.response?.data?.message ||
          error?.message ||
          "文章保存失败，请确认数据库字段是否已升级为 LONGTEXT。";
      }
    },
    editPost(post) {
      if (!this.canManagePost(post)) {
        this.errors.post = "你只能编辑自己发布的文章。";
        return;
      }
      this.postForm = {
        id: post.id,
        title: post.title,
        category_id: String(post.category_id),
        summary: post.summary,
        content: post.content,
      };
      this.switchView("admin");
      this.$nextTick(() => this.setEditorHtml(post.content || ""));
    },
    resetPostForm() {
      this.postForm = {
        id: null,
        title: "",
        category_id: "",
        summary: "",
        content: "",
      };
      this.$nextTick(() => this.setEditorHtml(""));
      this.errors.post = "";
    },
    async deletePost(id) {
      if (!confirm("确定要删除这篇文章吗？")) {
        return;
      }
      try {
        await this.apiPost("api/post_delete.php", { id });
        this.fetchPosts();
      } catch (error) {
        console.error(error);
      }
    },
    async submitCategory() {
      if (!this.canManageCategories) {
        this.errors.category = "只有管理员可以管理分类。";
        return;
      }
      if (!this.categoryForm.name) {
        this.errors.category = "分类名称不能为空。";
        return;
      }
      this.errors.category = "";
      try {
        const data = await this.apiPost("api/category_create.php", this.categoryForm);
        if (!data.success) {
          this.errors.category = data.message || "分类添加失败。";
          return;
        }
        this.categoryForm.name = "";
        this.fetchCategories();
      } catch (error) {
        this.errors.category = error?.response?.data?.message || "无法保存分类。";
      }
    },
    async removeCategory(id) {
      if (!this.canManageCategories) {
        this.errors.category = "只有管理员可以管理分类。";
        return;
      }
      try {
        await this.apiPost("api/category_delete.php", { id });
        this.fetchCategories();
      } catch (error) {
        console.error(error);
      }
    },
    async saveProfile() {
      if (!this.user) {
        return;
      }
      this.errors.bio = "";
      try {
        const data = await this.apiPost("api/profile_update.php", {
          username: this.profileForm.username,
          avatar: this.profileForm.avatar,
          bio: this.profileForm.bio,
        });
        if (!data.success) {
          this.errors.bio = data.message || "个人信息保存失败。";
          return;
        }
        this.user = data.user;
        this.profileEditorOpen = false;
      } catch (error) {
        this.errors.bio = error?.response?.data?.message || "个人信息保存失败。";
      }
    },
    toggleProfileEditor() {
      if (!this.user) {
        return;
      }
      const nextState = !this.profileEditorOpen;
      this.profileEditorOpen = nextState;
      this.errors.bio = "";
      if (nextState) {
        this.profileForm.username = this.user.username || "";
        this.profileForm.avatar = this.user.avatar || "";
        this.profileForm.bio = this.user.bio || "";
      }
    },
    async openPost(post) {
      this.activePost = post;
      this.currentView = "detail";
      this.lastVisitedLabel = "文章详情";
      this.commentForm = { content: "" };
      await this.fetchComments(post.id);
    },
    openAuthor(post) {
      this.activeAuthor = {
        id: post.user_id,
        username: post.author_name || "管理员",
        role: post.author_role || "user",
        bio: post.author_bio || "",
        avatar: post.author_avatar || "",
      };
      this.currentView = "author";
      this.lastVisitedLabel = "作者主页";
    },
    async toggleFavorite(post) {
      if (!this.user) {
        this.switchView("auth");
        return;
      }
      try {
        const data = await this.apiPost("api/favorite_toggle.php", { post_id: post.id });
        this.favorites = data.favorites || [];
      } catch (error) {
        console.error(error);
      }
    },
    isFavorite(postId) {
      return this.favorites.some((item) => Number(item.post_id) === Number(postId));
    },
    isLiked(postId) {
      return this.likes.some((item) => Number(item.post_id) === Number(postId));
    },
    async toggleLike(post) {
      if (!this.user) {
        this.switchView("auth");
        return;
      }
      try {
        const data = await this.apiPost("api/like_toggle.php", { post_id: post.id });
        this.likes = data.likes || [];
        await this.fetchPosts();
        if (this.activePost && Number(this.activePost.id) === Number(post.id)) {
          const refreshed = this.posts.find((item) => Number(item.id) === Number(post.id));
          if (refreshed) {
            this.activePost = refreshed;
          }
        }
      } catch (error) {
        console.error(error);
      }
    },
    canDeleteComment(comment) {
      if (!this.user || !this.activePost || !comment) {
        return false;
      }
      return (
        this.isAdmin ||
        Number(comment.user_id) === Number(this.user.id) ||
        Number(this.activePost.user_id) === Number(this.user.id)
      );
    },
    canManagePost(post) {
      if (!this.user || !post) {
        return false;
      }
      return this.isAdmin || Number(post.user_id) === Number(this.user.id);
    },
    async submitComment() {
      if (!this.user) {
        this.errors.comment = "请先登录后再发表评论。";
        this.switchView("auth");
        return;
      }
      if (!this.commentForm.content) {
        this.errors.comment = "评论内容不能为空。";
        return;
      }
      this.errors.comment = "";
      try {
        const data = await this.apiPost("api/comment_create.php", {
          post_id: this.activePost.id,
          nickname: this.user.username,
          content: this.commentForm.content,
        });
        if (!data.success) {
          this.errors.comment = data.message || "评论发布失败。";
          return;
        }
        this.commentForm = { content: "" };
        this.fetchComments(this.activePost.id);
      } catch (error) {
        this.errors.comment = "评论接口暂时不可用。";
      }
    },
    async deleteComment(comment) {
      if (!this.canDeleteComment(comment)) {
        return;
      }
      if (!confirm("确定要删除这条评论吗？")) {
        return;
      }
      try {
        const data = await this.apiPost("api/comment_delete.php", { id: comment.id });
        if (!data.success) {
          this.errors.comment = data.message || "删除评论失败。";
          return;
        }
        this.fetchComments(this.activePost.id);
        this.fetchPosts();
      } catch (error) {
        this.errors.comment = error?.response?.data?.message || "删除评论失败。";
      }
    },
    getCategoryName(categoryId) {
      const category = this.categories.find((item) => Number(item.id) === Number(categoryId));
      return category ? category.name : "未分类";
    },
    formatDate(value) {
      if (!value) {
        return "未知时间";
      }
      return new Date(value).toLocaleDateString("zh-CN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      });
    },
    formatCount(value) {
      return new Intl.NumberFormat("zh-CN").format(Number(value) || 0);
    },
    getViewLabel(view) {
      const found = this.navViews.find((item) => item.key === view);
      if (found) {
        return found.label;
      }
      if (view === "detail") {
        return "文章详情";
      }
      return "首页";
    },
    handleCubeMove(event) {
      event.preventDefault();
      if (!this.cubeInteraction.dragging) {
        return;
      }
      const offsetX = event.clientX - this.cubeInteraction.lastX;
      const offsetY = event.clientY - this.cubeInteraction.lastY;
      this.cubeRotation = {
        x: this.cubeRotation.x - offsetY * 0.6,
        y: this.cubeRotation.y + offsetX * 0.6,
      };
      this.cubeVelocity = {
        x: -offsetY * 0.02,
        y: offsetX * 0.02,
      };
      this.cubeInteraction.lastX = event.clientX;
      this.cubeInteraction.lastY = event.clientY;
    },
    startCubeDrag(event) {
      event.preventDefault();
      this.cubeInteraction.dragging = true;
      this.cubeInteraction.lastX = event.clientX;
      this.cubeInteraction.lastY = event.clientY;
    },
    stopCubeDrag() {
      this.cubeInteraction.dragging = false;
    },
    resetCubeTilt() {
      this.cubeInteraction.dragging = false;
    },
    //自動旋轉
    animateCube() {
      const run = () => {
        if (!this.cubeInteraction.dragging) {
          this.cubeRotation = {
            x: this.cubeRotation.x + this.cubeVelocity.x,
            y: this.cubeRotation.y + this.cubeVelocity.y,
          };
        }
        this.cubeVelocity = {
          x: this.cubeVelocity.x * 0.995 + 0.002,
          y: this.cubeVelocity.y * 0.995 + 0.004,
        };
        requestAnimationFrame(run);
      };
      run();
    },
    syncEditorContent(event) {
      this.postForm.content = event.target.innerHTML.trim();
    },
    handleEditorPaste(event) {
      const items = Array.from(event.clipboardData?.items || []);
      const imageItem = items.find((item) => item.type.startsWith("image/"));
      if (!imageItem) {
        return;
      }
      event.preventDefault();
      const file = imageItem.getAsFile();
      if (!file) {
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const imageHtml = `<p><img src="${reader.result}" alt="粘贴图片"></p>`;
        this.insertHtmlAtCursor(imageHtml);
        this.postForm.content = this.$refs.postEditor?.innerHTML.trim() || "";
      };
      reader.readAsDataURL(file);
    },
    insertHtmlAtCursor(html) {
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) {
        this.$refs.postEditor.innerHTML += html;
        return;
      }
      const range = selection.getRangeAt(0);
      range.deleteContents();
      const wrapper = document.createElement("div");
      wrapper.innerHTML = html;
      const fragment = document.createDocumentFragment();
      let node;
      let lastNode = null;
      while ((node = wrapper.firstChild)) {
        lastNode = fragment.appendChild(node);
      }
      range.insertNode(fragment);
      if (lastNode) {
        range.setStartAfter(lastNode);
        range.collapse(true);
        selection.removeAllRanges();
        selection.addRange(range);
      }
    },
    setEditorHtml(html) {
      if (this.$refs.postEditor) {
        const content = html || "";
        this.$refs.postEditor.innerHTML = content;
        this.postForm.content = content;
      }
    },
    parseNeteaseResource(url) {
      const text = String(url || "").trim();
      const playlistMatch =
        text.match(/playlist\?id=(\d+)/) ||
        text.match(/playlist\/(\d+)/) ||
        text.match(/[?&]id=(\d+)/);
      if (playlistMatch) {
        return { id: playlistMatch[1], kind: "playlist" };
      }
      return null;
    },
    extractImageUrlsFromHtml(html) {
      if (!html) {
        return [];
      }
      const doc = new DOMParser().parseFromString(html, "text/html");
      return Array.from(doc.querySelectorAll("img"))
        .map((img) => img.getAttribute("src") || "")
        .filter(Boolean);
    },
    firstImage(post) {
      return this.extractImageUrlsFromHtml(post.content)[0] || "";
    },
    //记录鼠标位置
    handlePointerMove(event) {
      this.particleState.pointer = {
        x: event.clientX,
        y: event.clientY,
      };
    },
    handleResize() {
      const canvas = document.getElementById("particle-canvas");
      if (!canvas) {
        return;
      }
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    },
    initParticles() {
      const canvas = document.getElementById("particle-canvas");
      if (!canvas) {
        return;
      }
      const ctx = canvas.getContext("2d");
      this.particleState.ctx = ctx;
      this.handleResize();
      //生成粒子对象
      this.particleState.particles = Array.from({ length: 56 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.55,
        vy: (Math.random() - 0.5) * 0.55,
        r: Math.random() * 2.4 + 1,
      }));

      const animate = () => {
        const { ctx: context, particles, pointer } = this.particleState;
        if (!context) {
          return;
        }

        context.clearRect(0, 0, canvas.width, canvas.height);
        //计算吸引距离，施加吸引力
        for (const particle of particles) {
          const dx = pointer.x - particle.x;
          const dy = pointer.y - particle.y;
          const distance = Math.sqrt(dx * dx + dy * dy) || 1;
          const force = Math.max(0, 140 - distance) / 1400;

          particle.vx += (dx / distance) * force;
          particle.vy += (dy / distance) * force;
          particle.x += particle.vx;
          particle.y += particle.vy;
          //速度衰减
          particle.vx *= 0.985;
          particle.vy *= 0.985;
          //边界反弹
          if (particle.x < 0 || particle.x > canvas.width) particle.vx *= -1;
          if (particle.y < 0 || particle.y > canvas.height) particle.vy *= -1;
          particle.x = Math.max(0, Math.min(canvas.width, particle.x));
          particle.y = Math.max(0, Math.min(canvas.height, particle.y));

          context.beginPath();
          context.fillStyle = "rgba(60, 168, 223, 0.45)";
          context.arc(particle.x, particle.y, particle.r, 0, Math.PI * 2);
          context.fill();
        }

        for (let i = 0; i < particles.length; i += 1) {
          for (let j = i + 1; j < particles.length; j += 1) {
            const a = particles[i];
            const b = particles[j];
            const dx = a.x - b.x;
            const dy = a.y - b.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            //近距离连线，越近越明显
            if (dist < 120) {
              context.beginPath();
              context.strokeStyle = `rgba(255, 159, 90, ${0.14 - dist / 900})`;
              context.lineWidth = 1;
              context.moveTo(a.x, a.y);
              context.lineTo(b.x, b.y);
              context.stroke();
            }
          }
        }

        this.particleState.rafId = requestAnimationFrame(animate);
      };

      animate();
    },
    formatContent(content) {
      if (!content) {
        return "";
      }
      const trimmed = String(content).trim();
      if (trimmed.includes("<") && trimmed.includes(">")) {
        return trimmed;
      }
      return trimmed
        .split("\n")
        .map((line) => `<p>${line}</p>`)
        .join("");
    },
  },
}).mount("#app");
