// ======================
// SCROLL SUAVE
// ======================
document.querySelectorAll('header nav a').forEach(link => {
    link.addEventListener('click', function (e) {
        const targetId = this.getAttribute('href');
        if (targetId && targetId.startsWith('#')) {
            e.preventDefault();
            const target = document.querySelector(targetId);
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        }
    });
});

// ======================
// NAVBAR DINÂMICA AO ROLAR
// ======================
const header = document.querySelector('header');
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
});

// ======================
// ATUALIZAR LINK ATIVO CONFORME SCROLL
// ======================
function atualizarLinkAtivo() {
    const secoes = ['home', 'sobre', 'desenvolvedores'];
    const scrollPos = window.pageYOffset + 150;

    for (let i = secoes.length - 1; i >= 0; i--) {
        const secao = document.getElementById(secoes[i]);
        if (secao && secao.offsetTop <= scrollPos) {
            document.querySelectorAll('.nav-links a').forEach(item => {
                item.classList.remove('active');
            });
            const links = document.querySelectorAll('.nav-links a');
            if (links[i]) links[i].classList.add('active');
            break;
        }
    }
}

window.addEventListener('scroll', atualizarLinkAtivo);

// ======================
// REVELAR CARDS AO ROLAR (Intersection Observer)
// ======================
const cards = document.querySelectorAll('.feature-card, .dev-card');

const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.2
});

cards.forEach(card => {
    observer.observe(card);
});

// ======================
// EFEITO RIPPLE NOS BOTÕES
// ======================
const buttons = document.querySelectorAll('.btn-purple, .btn-green, .btn-purple-footer, .btn-nav-login');

buttons.forEach(button => {
    button.addEventListener('click', function (e) {
        const circle = document.createElement('span');
        const diameter = Math.max(this.clientWidth, this.clientHeight);

        circle.style.width = diameter + 'px';
        circle.style.height = diameter + 'px';
        circle.style.position = 'absolute';
        circle.style.borderRadius = '50%';
        circle.style.background = 'rgba(255,255,255,.3)';
        circle.style.transform = 'scale(0)';
        circle.style.animation = 'ripple .6s linear';
        circle.style.left = e.offsetX - diameter / 2 + 'px';
        circle.style.top = e.offsetY - diameter / 2 + 'px';
        circle.style.pointerEvents = 'none';

        this.style.position = 'relative';
        this.style.overflow = 'hidden';
        this.appendChild(circle);

        setTimeout(() => circle.remove(), 600);
    });
});

// ======================
// HERO ANIMATION
// ======================
window.addEventListener('load', () => {
    const hero = document.querySelector('.hero-section');
    if (hero) {
        hero.style.opacity = '0';
        hero.style.transform = 'translateY(30px)';
        setTimeout(() => {
            hero.style.transition = 'all .8s ease';
            hero.style.opacity = '1';
            hero.style.transform = 'translateY(0)';
        }, 200);
    }
});
