// DOM Elements
const navbar = document.querySelector('.navbar');
const navMenu = document.querySelector('.nav-menu');
const hamburger = document.querySelector('.hamburger');
const navLinks = document.querySelectorAll('.nav-link');
const scrollDownBtn = document.querySelector('.scroll-down');
const contactForm = document.getElementById('contactForm');
const sections = document.querySelectorAll('section');

// Menu Mobile Toggle
function toggleMobileMenu() {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
    document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : 'auto';
}

if (hamburger) {
    hamburger.addEventListener('click', toggleMobileMenu);
}

// Close mobile menu when clicking on nav link
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        if (navMenu.classList.contains('active')) {
            toggleMobileMenu();
        }
    });
});

// Scroll Effects
function handleNavbarScroll() {
    if (window.scrollY > 100) {
        navbar.style.background = 'rgba(255, 255, 255, 0.98)';
        navbar.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.1)';
    } else {
        navbar.style.background = 'rgba(255, 255, 255, 0.95)';
        navbar.style.boxShadow = 'none';
    }
}

window.addEventListener('scroll', handleNavbarScroll);

// Smooth Scrolling for Navigation Links
navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = link.getAttribute('href');
        const targetSection = document.querySelector(targetId);
        
        if (targetSection) {
            const navHeight = navbar.offsetHeight;
            const targetPosition = targetSection.offsetTop - navHeight;
            
            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });
        }
    });
});

// Scroll Down Button
if (scrollDownBtn) {
    scrollDownBtn.addEventListener('click', () => {
        const aboutSection = document.querySelector('#about');
        if (aboutSection) {
            const navHeight = navbar.offsetHeight;
            const targetPosition = aboutSection.offsetTop - navHeight;
            
            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });
        }
    });
}

// Active Navigation Link Highlighting
function updateActiveNavLink() {
    const scrollPosition = window.scrollY + navbar.offsetHeight + 100;
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;
        const sectionId = section.getAttribute('id');
        
        if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${sectionId}`) {
                    link.classList.add('active');
                }
            });
        }
    });
}

window.addEventListener('scroll', updateActiveNavLink);

// Intersection Observer for Animations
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

// Observe elements for animation
const animateElements = document.querySelectorAll('.skill-category, .project-card, .stat, .contact-item');
animateElements.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
});

// Contact Form Handling
if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        
        // Show loading state
        submitBtn.textContent = 'Enviando...';
        submitBtn.disabled = true;
        
        // Get form data
        const formData = new FormData(contactForm);
        const name = formData.get('name');
        const email = formData.get('email');
        const subject = formData.get('subject');
        const message = formData.get('message');
        
        // Simulate form submission (replace with actual backend integration)
        setTimeout(() => {
            // Show success message
            showNotification(
                `Obrigado, ${name}! Sua mensagem foi enviada com sucesso. Retornaremos em breve.`,
                'success'
            );
            
            // Reset form
            contactForm.reset();
            
            // Reset button
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
            
        }, 2000);
    });
}

// Notification System
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification--${type}`;
    notification.innerHTML = `
        <div class="notification__content">
            <i class="fas ${
                type === 'success' ? 'fa-check-circle' :
                type === 'error' ? 'fa-exclamation-circle' :
                'fa-info-circle'
            }"></i>
            <span>${message}</span>
        </div>
        <button class="notification__close">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 0.75rem;
        box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
        z-index: 10000;
        max-width: 400px;
        animation: slideInRight 0.3s ease;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
    `;
    
    // Add animation styles
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        @keyframes slideOutRight {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
        .notification__content {
            display: flex;
            align-items: center;
            gap: 0.5rem;
        }
        .notification__close {
            background: none;
            border: none;
            color: white;
            cursor: pointer;
            padding: 0.25rem;
            border-radius: 50%;
            transition: background 0.3s ease;
        }
        .notification__close:hover {
            background: rgba(255, 255, 255, 0.2);
        }
    `;
    
    if (!document.querySelector('.notification-styles')) {
        style.className = 'notification-styles';
        document.head.appendChild(style);
    }
    
    // Add to page
    document.body.appendChild(notification);
    
    // Close button functionality
    const closeBtn = notification.querySelector('.notification__close');
    closeBtn.addEventListener('click', () => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    });
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (document.body.contains(notification)) {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }
    }, 5000);
}

// Typing Effect for Home Title
function typeWriter(element, text, speed = 100) {
    let i = 0;
    element.innerHTML = '';
    
    function type() {
        if (i < text.length) {
            element.innerHTML += text.charAt(i);
            i++;
            setTimeout(type, speed);
        }
    }
    
    type();
}

// Initialize typing effect
window.addEventListener('load', () => {
    const homeTitle = document.querySelector('.home-title');
    if (homeTitle) {
        const originalText = homeTitle.textContent;
        setTimeout(() => {
            typeWriter(homeTitle, originalText, 80);
        }, 500);
    }
});

// Skill Items Hover Effect
const skillItems = document.querySelectorAll('.skill-item');
skillItems.forEach(item => {
    item.addEventListener('mouseenter', () => {
        item.style.transform = 'scale(1.05) rotate(2deg)';
    });
    
    item.addEventListener('mouseleave', () => {
        item.style.transform = 'scale(1) rotate(0deg)';
    });
});

// Project Cards Parallax Effect
const projectCards = document.querySelectorAll('.project-card');

window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const parallaxSpeed = 0.5;
    
    projectCards.forEach((card, index) => {
        const rate = scrolled * parallaxSpeed * (index % 2 === 0 ? 1 : -1);
        if (card.getBoundingClientRect().top < window.innerHeight) {
            card.style.transform = `translateY(${rate * 0.1}px)`;
        }
    });
});

// Add CSS for active nav links
const navStyle = document.createElement('style');
navStyle.textContent = `
    .nav-link.active {
        color: var(--primary-color) !important;
    }
    .nav-link.active::after {
        width: 100% !important;
    }
`;
document.head.appendChild(navStyle);

// Efeitos especiais inspirados em Pokémon e Hollow Knight
function createPokemonParticles() {
    const colors = ['#fbbf24', '#dc2626', '#16a34a', '#2563eb', '#ec4899'];
    const skillsSection = document.querySelector('.skills');
    
    for (let i = 0; i < 15; i++) {
        const particle = document.createElement('div');
        particle.style.cssText = `
            position: absolute;
            width: 8px;
            height: 8px;
            background: ${colors[Math.floor(Math.random() * colors.length)]};
            border-radius: 50%;
            pointer-events: none;
            z-index: 1;
            opacity: 0.6;
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            animation: pokemonFloat ${3 + Math.random() * 4}s infinite ease-in-out;
        `;
        
        if (skillsSection) {
            skillsSection.appendChild(particle);
        }
    }
}

// Efeito Hollow Knight - Partículas de alma
function createSoulParticles() {
    const projectsSection = document.querySelector('.projects');
    
    for (let i = 0; i < 20; i++) {
        const soul = document.createElement('div');
        soul.style.cssText = `
            position: absolute;
            width: 4px;
            height: 12px;
            background: linear-gradient(to top, #38bdf8, #0ea5e9);
            border-radius: 2px;
            pointer-events: none;
            z-index: 1;
            opacity: 0.4;
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            animation: soulRise ${4 + Math.random() * 3}s infinite ease-out;
        `;
        
        if (projectsSection) {
            projectsSection.appendChild(soul);
        }
    }
}

// Adicionar animações CSS
const gameAnimations = document.createElement('style');
gameAnimations.textContent = `
    @keyframes pokemonFloat {
        0%, 100% {
            transform: translateY(0px) scale(1);
        }
        50% {
            transform: translateY(-20px) scale(1.2);
        }
    }
    
    @keyframes soulRise {
        0% {
            transform: translateY(0px) rotate(0deg);
            opacity: 0;
        }
        50% {
            opacity: 0.6;
        }
        100% {
            transform: translateY(-100px) rotate(360deg);
            opacity: 0;
        }
    }
    
    .pokemon-theme {
        background: linear-gradient(135deg, #fbbf24, #dc2626) !important;
    }
    
    .hollow-theme {
        background: linear-gradient(135deg, #0f0f0f, #38bdf8) !important;
    }
    
    .hybrid-theme {
        background: linear-gradient(135deg, #ec4899, #0ea5e9, #16a34a) !important;
    }
    
    /* Efeito de hover com som visual */
    .skill-item:hover {
        animation: skillPulse 0.6s ease;
    }
    
    @keyframes skillPulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.1); box-shadow: 0 0 20px rgba(59, 130, 246, 0.5); }
        100% { transform: scale(1.05); }
    }
    
    /* Efeito especial no título */
    .home-title {
        text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
    }
    
    .highlight:hover {
        animation: rainbowText 3s infinite linear;
    }
    
    @keyframes rainbowText {
        0% { filter: hue-rotate(0deg) brightness(1); }
        50% { filter: hue-rotate(180deg) brightness(1.2); }
        100% { filter: hue-rotate(360deg) brightness(1); }
    }
`;
document.head.appendChild(gameAnimations);

// Efeito sonoro visual ao clicar em skill items
skillItems.forEach(item => {
    item.addEventListener('click', () => {
        // Criar efeito de "hit"
        item.style.transform = 'scale(0.95)';
        item.style.background = '#fbbf24';
        
        setTimeout(() => {
            item.style.transform = '';
            item.style.background = '';
        }, 200);
        
        // Criar partículas de impacto
        for (let i = 0; i < 5; i++) {
            const spark = document.createElement('div');
            spark.style.cssText = `
                position: absolute;
                width: 6px;
                height: 6px;
                background: #facc15;
                border-radius: 50%;
                pointer-events: none;
                z-index: 1000;
                left: ${item.offsetLeft + Math.random() * item.offsetWidth}px;
                top: ${item.offsetTop + Math.random() * item.offsetHeight}px;
                animation: sparkFly 0.8s ease-out forwards;
            `;
            
            document.body.appendChild(spark);
            
            setTimeout(() => spark.remove(), 800);
        }
    });
});

// Animação das faiscas
const sparkAnimation = document.createElement('style');
sparkAnimation.textContent = `
    @keyframes sparkFly {
        0% {
            transform: translate(0, 0) scale(1);
            opacity: 1;
        }
        100% {
            transform: translate(${Math.random() * 100 - 50}px, ${Math.random() * 100 - 50}px) scale(0);
            opacity: 0;
        }
    }
`;
document.head.appendChild(sparkAnimation);

// Função para executar Hollow Knight
function launchHollowKnight(event) {
    // Prevenir comportamento padrão do link
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }
    // Feedback imediato no botão
    const button = document.querySelector('.play-game-btn');
    if (button) {
        button.style.transform = 'scale(0.95)';
        button.style.opacity = '0.8';
        setTimeout(() => {
            button.style.transform = '';
            button.style.opacity = '';
        }, 150);
    }
    
    // Criar modal épico para Hollow Knight
    const modal = document.createElement('div');
    modal.innerHTML = `
        <div class="hollow-modal-overlay">
            <div class="hollow-modal">
                <div class="hollow-modal-header">
                    <h2>🐍 Mope.io Portal 🐍</h2>
                    <p>Prepare-se para a batalha online...</p>
                </div>
                <div class="hollow-modal-body">
                    <div class="hollow-knight-art">
                        🐍🌍🎮
                    </div>
                    <p>Você está prestes a entrar no mundo de Mope.io!</p>
                    <p><strong>Dica:</strong> Comece como um rato e evolua até se tornar o predador supremo!</p>
                    
                    <div class="hollow-buttons">
                        <button onclick="executeHollowKnight(event)" class="btn-hollow-play">
                            🐍 Jogar Mope.io
                        </button>
                        <button onclick="closeHollowModal(event)" class="btn-hollow-cancel">
                            ❌ Cancelar
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Estilos do modal
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        z-index: 10000;
    `;
    
    document.body.appendChild(modal);
    
    // Efeito de entrada
    requestAnimationFrame(() => {
        modal.querySelector('.hollow-modal-overlay').style.opacity = '1';
        modal.querySelector('.hollow-modal').style.transform = 'scale(1)';
    });
}

function executeHollowKnight(event) {
    // Prevenir comportamento padrão
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }
    
    // Mostrar notificação de redirecionamento
    showNotification(
        '🎮 <strong>Redirecionando para Mope.io!</strong><br>' +
        '🐍 <em>Prepare-se para a batalha online!</em><br>' +
        '✨ <em>Divirta-se!</em>', 
        'success'
    );
    
    // Fechar modal
    closeHollowModal();
    
    // Efeito especial de partículas
    createHollowKnightParticles();
    
    // Redirecionar para Mope.io após um breve delay para mostrar efeitos
    setTimeout(() => {
        window.open('https://mope.io', '_blank');
    }, 800);
}

// Função de fallback com múltiplas opções
function executeHollowKnightFallback() {
    // Tentar executar o script PowerShell existente
    try {
        const psLink = document.createElement('a');
        psLink.href = 'launch_hollow_knight.ps1';
        psLink.download = 'launch_hollow_knight.ps1';
        psLink.click();
        
        // Tentar executar o PowerShell automaticamente
        setTimeout(() => {
            window.open('launch_hollow_knight.ps1', '_blank');
        }, 500);
        
        showNotification(
            '🎮 <strong>Hollow Knight - PowerShell Launcher!</strong><br><br>' +
            '📁 <strong>Opções de Execução:</strong><br>' +
            '1️⃣ <strong>RECOMENDADO:</strong> Clique duas vezes em <strong>"launch_hollow_knight.ps1"</strong><br>' +
            '2️⃣ Ou clique duas vezes em <strong>"launch_hollow_knight.bat"</strong><br>' +
            '3️⃣ Ou navegue até <strong>games/Hollow Knight/</strong> e execute <strong>hollow_knight.exe</strong><br><br>' +
            '✨ <em>O PowerShell script é mais confiável!</em>', 
            'success'
        );
        
    } catch (e) {
        // Fallback para batch se PowerShell falhar
        createBatchLauncher();
    }
}

// Função para criar launcher batch
function createBatchLauncher() {
    const batchContent = `@echo off\r\necho 🗡️ Iniciando Hollow Knight... 🗡️\r\necho.\r\necho Adentre Hallownest e prepare-se para a aventura!\r\necho.\r\ncd "games\\Hollow Knight"\r\nstart "" "hollow_knight.exe"\r\necho.\r\necho ✨ Hollow Knight foi executado com sucesso!\r\necho Divirta-se explorando as profundezas de Hallownest!\r\ntimeout /t 3 >nul\r\nexit`;
    
    const blob = new Blob([batchContent], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'launch_hollow_knight.bat';
    link.click();
    
    showNotification(
        '🎮 <strong>Hollow Knight - Batch Launcher!</strong><br><br>' +
        '📁 <strong>Como usar:</strong><br>' +
        '1️⃣ Clique duas vezes em <strong>"launch_hollow_knight.bat"</strong> (baixado)<br>' +
        '2️⃣ Ou navegue até <strong>games/Hollow Knight/</strong><br>' +
        '3️⃣ Execute <strong>hollow_knight.exe</strong> diretamente<br><br>' +
        '✨ <em>Divirta-se em Hallownest!</em>', 
        'success'
    );
}

function closeHollowModal(event) {
    // Prevenir comportamento padrão
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }
    const modal = document.querySelector('.hollow-modal-overlay');
    if (modal) {
        modal.style.opacity = '0';
        modal.parentElement.style.transform = 'scale(0.8)';
        setTimeout(() => {
            modal.parentElement.remove();
        }, 300);
    }
}

// Estilos do modal Hollow Knight
const hollowModalStyles = document.createElement('style'); 
hollowModalStyles.textContent = `
    .hollow-modal-overlay {
        background: linear-gradient(135deg, rgba(15, 15, 15, 0.95), rgba(5, 5, 5, 0.98));
        display: flex;
        align-items: center;
        justify-content: center;
        opacity: 0;
        transition: opacity 0.3s ease;
        width: 100%;
        height: 100%;
    }
    
    .hollow-modal {
        background: linear-gradient(135deg, #1a1a1a, #2a2a2a);
        border: 3px solid #38bdf8;
        border-radius: 15px;
        padding: 2rem;
        max-width: 500px;
        width: 90%;
        text-align: center;
        box-shadow: 0 0 50px rgba(56, 189, 248, 0.3), inset 0 0 20px rgba(56, 189, 248, 0.1);
        transform: scale(0.8);
        transition: transform 0.3s ease;
        position: relative;
        overflow: hidden;
    }
    
    .hollow-modal::before {
        content: '';
        position: absolute;
        top: -50%;
        left: -50%;
        width: 200%;
        height: 200%;
        background: linear-gradient(45deg, transparent, rgba(56, 189, 248, 0.1), transparent);
        animation: hollowShimmer 3s infinite;
        pointer-events: none;
    }
    
    @keyframes hollowShimmer {
        0% { transform: translateX(-100%) translateY(-100%) rotate(0deg); }
        100% { transform: translateX(100%) translateY(100%) rotate(360deg); }
    }
    
    .hollow-modal-header h2 {
        color: #38bdf8;
        margin-bottom: 0.5rem;
        font-size: 2rem;
        text-shadow: 0 0 10px rgba(56, 189, 248, 0.5);
        position: relative;
        z-index: 2;
    }
    
    .hollow-modal-header p {
        color: #fb923c;
        font-style: italic;
        margin-bottom: 1.5rem;
        position: relative;
        z-index: 2;
    }
    
    .hollow-knight-art {
        font-size: 4rem;
        margin: 1rem 0;
        animation: hollowFloat 2s infinite ease-in-out;
        position: relative;
        z-index: 2;
    }
    
    @keyframes hollowFloat {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-10px); }
    }
    
    .hollow-modal-body p {
        color: #e2e8f0;
        margin-bottom: 1rem;
        line-height: 1.6;
        position: relative;
        z-index: 2;
    }
    
    .hollow-buttons {
        display: flex;
        gap: 1rem;
        justify-content: center;
        margin-top: 2rem;
        position: relative;
        z-index: 2;
    }
    
    .btn-hollow-play {
        background: linear-gradient(135deg, #38bdf8, #0ea5e9);
        color: #0f172a;
        border: none;
        padding: 1rem 2rem;
        border-radius: 8px;
        font-weight: bold;
        font-size: 1.1rem;
        cursor: pointer;
        transition: all 0.3s ease;
        box-shadow: 0 4px 15px rgba(56, 189, 248, 0.3);
    }
    
    .btn-hollow-play:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 20px rgba(56, 189, 248, 0.5);
        background: linear-gradient(135deg, #0ea5e9, #0284c7);
    }
    
    .btn-hollow-cancel {
        background: linear-gradient(135deg, #64748b, #475569);
        color: white;
        border: none;
        padding: 1rem 2rem;
        border-radius: 8px;
        font-weight: bold;
        font-size: 1.1rem;
        cursor: pointer;
        transition: all 0.3s ease;
    }
    
    .btn-hollow-cancel:hover {
        transform: translateY(-2px);
        background: linear-gradient(135deg, #475569, #334155);
    }
`;
}
document.head.appendChild(hollowModalStyles);

// Função para criar efeito especial quando o jogo é executado
function createHollowKnightParticles() {
    const colors = ['#38bdf8', '#0ea5e9', '#fb923c', '#e2e8f0'];
    
    for (let i = 0; i < 30; i++) {
        const particle = document.createElement('div');
        particle.style.cssText = `
            position: fixed;
            width: 6px;
            height: 6px;
            background: ${colors[Math.floor(Math.random() * colors.length)]};
            border-radius: 50%;
            pointer-events: none;
            z-index: 9999;
            left: 50%;
            top: 50%;
            box-shadow: 0 0 10px currentColor;
            animation: hollowExplosion ${1 + Math.random() * 2}s ease-out forwards;
        `;
        
        document.body.appendChild(particle);
        
        setTimeout(() => particle.remove(), 3000);
    }
}

// Animação da explosão de partículas
const hollowParticleStyles = document.createElement('style');
hollowParticleStyles.textContent = `
    @keyframes hollowExplosion {
        0% {
            transform: translate(-50%, -50%) scale(0);
            opacity: 1;
        }
        50% {
            opacity: 0.8;
        }
        100% {
            transform: translate(
                calc(-50% + ${Math.random() * 400 - 200}px), 
                calc(-50% + ${Math.random() * 400 - 200}px)
            ) scale(1);
            opacity: 0;
        }
    }
`;
document.head.appendChild(hollowParticleStyles);
// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Set initial active nav link
    updateActiveNavLink();
    
    // Add loading animation to page
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 0.5s ease';
        document.body.style.opacity = '1';
        
        // Inicializar efeitos especiais
        setTimeout(() => {
            createPokemonParticles();
            createSoulParticles();
        }, 1000);
    }, 100);
});
