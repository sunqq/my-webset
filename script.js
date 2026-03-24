// 平滑滚动
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// 导航栏滚动效果
const header = document.querySelector('header');
let lastScrollY = window.scrollY;

window.addEventListener('scroll', () => {
    if (window.scrollY > 100) {
        header.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.15)';
    } else {
        header.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
    }
    lastScrollY = window.scrollY;
});

// 简单的元素进入动画
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// 观察需要动画的元素
document.querySelectorAll('.project-card, .about-content').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
});

// 欢迎消息（可选，首次访问时显示）
if (!localStorage.getItem('visited')) {
    console.log('欢迎访问我的个人网站！');
    localStorage.setItem('visited', 'true');
}

// 粒子背景效果
(function() {
    const canvas = document.getElementById('particle-canvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    let particles = [];
    let animationId = null;
    let isActive = true;
    
    // 设置画布尺寸
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    
    // 粒子类
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * 0.5;
            this.vy = (Math.random() - 0.5) * 0.5;
            this.radius = Math.random() * 2 + 1;
        }
        
        update() {
            this.x += this.vx;
            this.y += this.vy;
            
            // 边界反弹
            if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
            if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
        }
        
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
            ctx.fill();
        }
    }
    
    // 初始化粒子
    function initParticles() {
        particles = [];
        const particleCount = Math.min(80, Math.floor((canvas.width * canvas.height) / 15000));
        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle());
        }
    }
    initParticles();
    
    // 绘制连线
    function drawConnections() {
        const maxDistance = 150;
        for (let i = 0; i < particles.length; i++) {
            let connections = 0;
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < maxDistance && connections < 3) {
                    const opacity = (1 - distance / maxDistance) * 0.3;
                    ctx.beginPath();
                    ctx.strokeStyle = `rgba(255, 255, 255, ${opacity})`;
                    ctx.lineWidth = 1;
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                    connections++;
                }
            }
        }
    }
    
    // 动画循环
    let frameCount = 0;
    function animate() {
        if (!isActive) return;
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // 每2帧更新一次，优化性能
        frameCount++;
        const shouldUpdate = frameCount % 2 === 0;
        
        particles.forEach(particle => {
            if (shouldUpdate) particle.update();
            particle.draw();
        });
        
        drawConnections();
        animationId = requestAnimationFrame(animate);
    }
    animate();
    
    // 响应式处理
    window.addEventListener('resize', () => {
        resizeCanvas();
        initParticles();
    });
    
    // 页面可见性控制，节省资源
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            isActive = false;
            if (animationId) cancelAnimationFrame(animationId);
        } else {
            isActive = true;
            animate();
        }
    });
    
    // 鼠标交互 - 粒子轻微排斥
    canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        
        particles.forEach(particle => {
            const dx = particle.x - mouseX;
            const dy = particle.y - mouseY;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < 100) {
                const force = (100 - distance) / 100 * 0.5;
                particle.x += dx / distance * force;
                particle.y += dy / distance * force;
            }
        });
    });
})();

// 数字雨效果 (Matrix Rain)
(function() {
    const canvas = document.getElementById('matrix-canvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    
    // 字符集 - 数字和数据相关符号
    const chars = '01DATAアイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン';
    const charArray = chars.split('');
    
    const fontSize = 14;
    const columns = Math.floor(canvas.width / fontSize);
    const drops = [];
    
    // 初始化每列的起始位置
    for (let i = 0; i < columns; i++) {
        drops[i] = Math.random() * -100;
    }
    
    let frameCount = 0;
    let isActive = true;
    let animationId = null;
    
    function draw() {
        if (!isActive) return;
        
        frameCount++;
        // 每2帧更新一次，降低性能消耗
        if (frameCount % 2 !== 0) {
            animationId = requestAnimationFrame(draw);
            return;
        }
        
        // 半透明黑色覆盖，形成拖尾效果
        ctx.fillStyle = 'rgba(13, 71, 161, 0.05)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.fillStyle = 'rgba(79, 195, 247, 0.5)';
        ctx.font = fontSize + 'px monospace';
        
        for (let i = 0; i < drops.length; i++) {
            // 随机选择字符
            const char = charArray[Math.floor(Math.random() * charArray.length)];
            
            // 绘制字符
            ctx.fillText(char, i * fontSize, drops[i] * fontSize);
            
            // 偶尔绘制亮色字符
            if (Math.random() > 0.98) {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
                ctx.fillText(char, i * fontSize, drops[i] * fontSize);
                ctx.fillStyle = 'rgba(79, 195, 247, 0.5)';
            }
            
            // 移动雨滴位置
            drops[i]++;
            
            // 重置雨滴位置
            if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
                drops[i] = 0;
            }
        }
        
        animationId = requestAnimationFrame(draw);
    }
    
    draw();
    
    // 响应式
    window.addEventListener('resize', () => {
        resizeCanvas();
        const newColumns = Math.floor(canvas.width / fontSize);
        while (drops.length < newColumns) drops.push(Math.random() * -100);
        while (drops.length > newColumns) drops.pop();
    });
    
    // 页面可见性控制
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            isActive = false;
            if (animationId) cancelAnimationFrame(animationId);
        } else {
            isActive = true;
            draw();
        }
    });
})();

// 六边形网格动态激活效果
(function() {
    const hexes = document.querySelectorAll('.hex');
    if (hexes.length === 0) return;
    
    setInterval(() => {
        // 随机激活一个非活跃六边形
        const inactiveHexes = Array.from(hexes).filter(h => !h.classList.contains('active'));
        const activeHexes = Array.from(hexes).filter(h => h.classList.contains('active'));
        
        if (inactiveHexes.length > 0 && Math.random() > 0.3) {
            const randomHex = inactiveHexes[Math.floor(Math.random() * inactiveHexes.length)];
            randomHex.classList.add('active');
            
            // 3秒后移除激活状态
            setTimeout(() => {
                randomHex.classList.remove('active');
            }, 3000);
        }
        
        // 偶尔也移除一个活跃状态
        if (activeHexes.length > 3 && Math.random() > 0.7) {
            const randomActive = activeHexes[Math.floor(Math.random() * activeHexes.length)];
            randomActive.classList.remove('active');
        }
    }, 1500);
})();
