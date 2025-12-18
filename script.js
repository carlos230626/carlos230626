// script.js - WinTech - Control de música mejorado + Formulario WhatsApp

document.addEventListener('DOMContentLoaded', function() {
    // ===== CONTROL DE MÚSICA =====
    const audioPlayer = document.getElementById('backgroundAudio');
    const toggleBtn = document.getElementById('musicToggle');
    const volumeSlider = document.getElementById('volumeSlider');
    const volumeDownBtn = document.getElementById('volumeDown');
    const volumeUpBtn = document.getElementById('volumeUp');
    const musicStatus = document.getElementById('musicStatus');
    
    // Verificar que el elemento de audio exista
    if (!audioPlayer) {
        console.error('Elemento de audio no encontrado');
        return;
    }
    
    // Estado inicial
    let isPlaying = false;
    
    // Configurar volumen inicial
    audioPlayer.volume = 0.5; // 50% de volumen
    if (volumeSlider) volumeSlider.value = 50;
    
    // ===== FUNCIONES DE CONTROL DE MÚSICA =====
    
    function toggleMusic() {
        if (!audioPlayer) return;
        
        if (isPlaying) {
            pauseMusic();
        } else {
            playMusic();
        }
    }
    
    function playMusic() {
        audioPlayer.play().then(() => {
            isPlaying = true;
            updateUI();
            showNotification('🎵 Música activada');
        }).catch(error => {
            console.error('Error al reproducir:', error);
            
            if (error.name === 'NotAllowedError') {
                showNotification('🔊 Haz clic para activar la música');
            }
            
            isPlaying = false;
            updateUI();
        });
    }
    
    function pauseMusic() {
        audioPlayer.pause();
        isPlaying = false;
        updateUI();
        showNotification('⏸️ Música pausada');
    }
    
    function updateUI() {
        if (toggleBtn) {
            if (isPlaying) {
                toggleBtn.innerHTML = '<i class="fas fa-pause"></i>';
                toggleBtn.classList.add('playing');
                if (musicStatus) musicStatus.textContent = 'Música: Reproduciendo';
            } else {
                toggleBtn.innerHTML = '<i class="fas fa-play"></i>';
                toggleBtn.classList.remove('playing');
                if (musicStatus) musicStatus.textContent = 'Música: Pausada';
            }
        }
    }
    
    function updateVolume() {
        if (!audioPlayer || !volumeSlider) return;
        
        const volume = volumeSlider.value / 100;
        audioPlayer.volume = volume;
        
        if (volumeDownBtn) {
            volumeDownBtn.disabled = volume <= 0;
        }
        if (volumeUpBtn) {
            volumeUpBtn.disabled = volume >= 1;
        }
    }
    
    function showNotification(message) {
        const oldNotification = document.querySelector('.music-notification');
        if (oldNotification) {
            oldNotification.remove();
        }
        
        const notification = document.createElement('div');
        notification.className = 'music-notification';
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 300);
        }, 3000);
    }
    
    // ===== EVENT LISTENERS DE MÚSICA =====
    
    if (toggleBtn) {
        toggleBtn.addEventListener('click', toggleMusic);
    }
    
    if (volumeSlider) {
        volumeSlider.addEventListener('input', updateVolume);
    }
    
    if (volumeDownBtn) {
        volumeDownBtn.addEventListener('click', () => {
            if (volumeSlider) {
                let currentVol = parseInt(volumeSlider.value);
                let newVol = Math.max(0, currentVol - 10);
                volumeSlider.value = newVol;
                updateVolume();
            }
        });
    }
    
    if (volumeUpBtn) {
        volumeUpBtn.addEventListener('click', () => {
            if (volumeSlider) {
                let currentVol = parseInt(volumeSlider.value);
                let newVol = Math.min(100, currentVol + 10);
                volumeSlider.value = newVol;
                updateVolume();
            }
        });
    }
    
    audioPlayer.addEventListener('ended', function() {
        this.currentTime = 0;
        if (isPlaying) {
            this.play().catch(e => console.log('Error al reiniciar:', e));
        }
    });
    
    audioPlayer.addEventListener('error', function(e) {
        console.error('Error de audio:', e);
        showNotification('❌ Error cargando la música');
        isPlaying = false;
        updateUI();
    });
    
    // Intentar reproducir automáticamente
    audioPlayer.play().then(() => {
        isPlaying = true;
        updateUI();
        showNotification('🎶 Música iniciada automáticamente');
    }).catch(error => {
        console.log('Autoplay bloqueado:', error);
        isPlaying = false;
        updateUI();
    });
    
    // ===== FORMULARIO WHATSAPP =====
    const contactForm = document.getElementById('contactForm');
    
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Obtener valores del formulario
            const name = document.getElementById('name').value.trim();
            const email = document.getElementById('email').value.trim();
            const phone = document.getElementById('phone').value.trim();
            const serviceSelect = document.getElementById('service');
            const serviceValue = serviceSelect.value;
            const serviceText = serviceSelect.options[serviceSelect.selectedIndex].text;
            const message = document.getElementById('message').value.trim();
            
            // Validaciones básicas
            if (!name || !email || !serviceValue || !message) {
                showFormAlert('Por favor, completa todos los campos obligatorios', 'error');
                return;
            }
            
            if (!isValidEmail(email)) {
                showFormAlert('Por favor, introduce un email válido', 'error');
                return;
            }
            
            // Crear mensaje para WhatsApp
            const whatsappMessage = `¡Hola WinTech! 👋

*NUEVA SOLICITUD DE SERVICIO TÉCNICO*

*📋 INFORMACIÓN DEL CLIENTE:*
• *Nombre:* ${name}
• *Email:* ${email}
• *Teléfono:* ${phone || 'No especificado'}

*🔧 SERVICIO SOLICITADO:*
${serviceText}

*📝 DESCRIPCIÓN DEL PROBLEMA:*
${message}

*⏰ FECHA Y HORA:* ${new Date().toLocaleString('es-BO', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            })}

*📍 UBICACIÓN:* Ciudad de Riberalta, Bolivia

*📞 PREFIERO SER CONTACTADO POR:* ${phone ? 'Teléfono 📱' : 'Email 📧'}

¡Espero su pronta respuesta! Gracias.`;

            // Codificar el mensaje para URL
            const encodedMessage = encodeURIComponent(whatsappMessage);
            
            // Tu número de WhatsApp (el QR apunta a +59174355829)
            const whatsappURL = `https://wa.me/59174355829?text=${encodedMessage}`;
            
            // Mostrar confirmación
            const confirmMessage = `¿Estás seguro de enviar esta solicitud?\n\nSerás redirigido a WhatsApp para completar el envío.`;
            
            if (confirm(confirmMessage)) {
                // Mostrar loading en el botón
                const submitBtn = contactForm.querySelector('.btn-submit');
                const originalText = submitBtn.innerHTML;
                submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Enviando...';
                submitBtn.disabled = true;
                
                // Guardar datos en localStorage (por si hay error)
                saveFormData({ name, email, phone, service: serviceValue, message });
                
                // Esperar 1 segundo y abrir WhatsApp
                setTimeout(() => {
                    // Abrir WhatsApp en nueva pestaña
                    window.open(whatsappURL, '_blank');
                    
                    // Restaurar botón
                    submitBtn.innerHTML = originalText;
                    submitBtn.disabled = false;
                    
                    // Mostrar mensaje de éxito
                    showFormAlert('✅ ¡Solicitud enviada! Revisa WhatsApp para completar el envío.', 'success');
                    
                    // Resetear formulario después de 2 segundos
                    setTimeout(() => {
                        contactForm.reset();
                        
                        // Enfocar el primer campo
                        document.getElementById('name').focus();
                    }, 2000);
                    
                }, 1000);
            }
        });
    }
    
    // ===== FUNCIONES AUXILIARES =====
    
    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
    
    function showFormAlert(message, type) {
        // Eliminar alerta anterior si existe
        const existingAlert = document.querySelector('.form-alert');
        if (existingAlert) existingAlert.remove();
        
        // Crear nueva alerta
        const alertDiv = document.createElement('div');
        alertDiv.className = `form-alert alert-${type}`;
        
        // Icono según tipo
        let icon = '';
        if (type === 'success') icon = '<i class="fas fa-check-circle"></i> ';
        if (type === 'error') icon = '<i class="fas fa-exclamation-circle"></i> ';
        if (type === 'warning') icon = '<i class="fas fa-exclamation-triangle"></i> ';
        
        alertDiv.innerHTML = icon + message;
        
        // Estilos de la alerta
        alertDiv.style.cssText = `
            padding: 15px 20px;
            margin-bottom: 20px;
            border-radius: var(--border-radius-md);
            font-weight: 500;
            text-align: center;
            animation: fadeIn 0.3s ease;
            background-color: ${type === 'success' ? '#d4edda' : '#f8d7da'};
            color: ${type === 'success' ? '#155724' : '#721c24'};
            border: 1px solid ${type === 'success' ? '#c3e6cb' : '#f5c6cb'};
            font-size: 0.95rem;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
        `;
        
        // Agregar al formulario
        const contactForm = document.getElementById('contactForm');
        if (contactForm) {
            const formHeader = contactForm.querySelector('h3');
            if (formHeader) {
                formHeader.parentNode.insertBefore(alertDiv, formHeader.nextSibling);
            }
            
            // Auto-remover después de 5 segundos
            setTimeout(() => {
                if (alertDiv.parentNode) {
                    alertDiv.style.opacity = '0';
                    alertDiv.style.transition = 'opacity 0.5s ease';
                    setTimeout(() => alertDiv.remove(), 500);
                }
            }, 5000);
        }
    }
    
    function saveFormData(data) {
        try {
            localStorage.setItem('wintech_form_data', JSON.stringify(data));
            localStorage.setItem('wintech_form_time', Date.now());
        } catch (e) {
            console.log('No se pudo guardar en localStorage:', e);
        }
    }
    
    function loadFormData() {
        try {
            const saved = localStorage.getItem('wintech_form_data');
            const time = localStorage.getItem('wintech_form_time');
            
            // Borrar datos después de 24 horas
            if (time && Date.now() - time > 86400000) {
                localStorage.removeItem('wintech_form_data');
                localStorage.removeItem('wintech_form_time');
                return null;
            }
            
            return saved ? JSON.parse(saved) : null;
        } catch (e) {
            return null;
        }
    }
    
    // Cargar datos guardados al cargar la página
    window.addEventListener('load', function() {
        const savedData = loadFormData();
        if (savedData) {
            // Preguntar si quiere restaurar
            if (confirm('¿Deseas recuperar los datos del último formulario que llenaste?')) {
                document.getElementById('name').value = savedData.name || '';
                document.getElementById('email').value = savedData.email || '';
                document.getElementById('phone').value = savedData.phone || '';
                document.getElementById('service').value = savedData.service || '';
                document.getElementById('message').value = savedData.message || '';
                
                showFormAlert('📝 Datos recuperados. Revisa y completa el formulario.', 'info');
            }
        }
    });
    
    // ===== FUNCIONES GENERALES DEL SITIO =====
    
    // Menú móvil
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');
    
    if (mobileMenuBtn && navMenu) {
        mobileMenuBtn.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            const icon = mobileMenuBtn.querySelector('i');
            
            if (navMenu.classList.contains('active')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
                document.body.style.overflow = 'hidden';
            } else {
                icon.classList.add('fa-bars');
                icon.classList.remove('fa-times');
                document.body.style.overflow = 'auto';
            }
        });
        
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                navMenu.classList.remove('active');
                mobileMenuBtn.querySelector('i').classList.add('fa-bars');
                mobileMenuBtn.querySelector('i').classList.remove('fa-times');
                document.body.style.overflow = 'auto';
            });
        });
    }
    
    // Scroll suave
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                const headerHeight = document.querySelector('header').offsetHeight;
                window.scrollTo({
                    top: targetElement.offsetTop - headerHeight,
                    behavior: 'smooth'
                });
            }
        });
    });
    
    // Header scroll effect
    window.addEventListener('scroll', function() {
        const header = document.querySelector('header');
        if (window.scrollY > 100) {
            header.style.boxShadow = '0 5px 15px rgba(0, 0, 0, 0.1)';
            header.style.background = 'rgba(255, 255, 255, 0.98)';
        } else {
            header.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.1)';
            header.style.background = 'rgba(255, 255, 255, 0.95)';
        }
    });
    
    // Año actual en el footer
    const copyrightElement = document.querySelector('.copyright');
    if (copyrightElement) {
        const currentYear = new Date().getFullYear();
        copyrightElement.innerHTML = `&copy; ${currentYear} WinTech. Todos los derechos reservados.`;
    }
    
    // Validación en tiempo real del formulario
    const formInputs = document.querySelectorAll('#contactForm input, #contactForm select, #contactForm textarea');
    formInputs.forEach(input => {
        input.addEventListener('blur', function() {
            validateField(this);
        });
        
        input.addEventListener('input', function() {
            if (this.value.trim()) {
                this.classList.add('valid');
                this.classList.remove('invalid');
            }
        });
    });
    
    function validateField(field) {
        const value = field.value.trim();
        
        if (field.hasAttribute('required') && !value) {
            field.classList.add('invalid');
            field.classList.remove('valid');
            return false;
        }
        
        if (field.type === 'email' && value && !isValidEmail(value)) {
            field.classList.add('invalid');
            field.classList.remove('valid');
            return false;
        }
        
        field.classList.add('valid');
        field.classList.remove('invalid');
        return true;
    }
    
    // Agregar estilos CSS para validación
    const style = document.createElement('style');
    style.textContent = `
        .form-group input.valid,
        .form-group select.valid,
        .form-group textarea.valid {
            border-color: #28a745 !important;
        }
        
        .form-group input.invalid,
        .form-group select.invalid,
        .form-group textarea.invalid {
            border-color: #dc3545 !important;
        }
        
        .form-group input:focus.valid,
        .form-group select:focus.valid,
        .form-group textarea:focus.valid {
            box-shadow: 0 0 0 0.2rem rgba(40, 167, 69, 0.25) !important;
        }
        
        .form-group input:focus.invalid,
        .form-group select:focus.invalid,
        .form-group textarea:focus.invalid {
            box-shadow: 0 0 0 0.2rem rgba(220, 53, 69, 0.25) !important;
        }
        
        .btn-submit:disabled {
            opacity: 0.7;
            cursor: not-allowed;
        }
        
        .fa-spin {
            animation: fa-spin 1s infinite linear;
        }
        
        @keyframes fa-spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
    `;
    document.head.appendChild(style);
    
    // Efecto de escritura automática en el hero (opcional)
    const heroTitle = document.querySelector('.hero h1');
    if (heroTitle) {
        const originalText = heroTitle.textContent;
        heroTitle.textContent = '';
        let i = 0;
        
        function typeWriter() {
            if (i < originalText.length) {
                heroTitle.textContent += originalText.charAt(i);
                i++;
                setTimeout(typeWriter, 50);
            }
        }
        
        // Iniciar después de 1 segundo
        setTimeout(typeWriter, 1000);
    }
    
    // Contador de servicios realizados (efecto visual)
    function animateCounter(element, target, duration) {
        let start = 0;
        const increment = target / (duration / 16); // 60fps
        
        function update() {
            start += increment;
            if (start < target) {
                element.textContent = Math.floor(start);
                requestAnimationFrame(update);
            } else {
                element.textContent = target;
            }
        }
        
        update();
    }
    
    // Agregar contadores si quieres mostrar estadísticas
    const statsSection = document.querySelector('.stats');
    if (statsSection) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const counters = entry.target.querySelectorAll('.counter');
                    counters.forEach(counter => {
                        const target = parseInt(counter.getAttribute('data-target'));
                        animateCounter(counter, target, 2000);
                    });
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });
        
        observer.observe(statsSection);
    }
});

// Función global para abrir WhatsApp directamente (para los botones de "Solicitar")
function openWhatsApp(service) {
    const message = `¡Hola WinTech! 👋\n\nMe interesa el servicio de: *${service}*\n\nPor favor contáctame para más información.`;
    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/59174355829?text=${encodedMessage}`, '_blank');
}

// Actualizar los enlaces de "Solicitar" en las tarjetas de servicio
document.addEventListener('DOMContentLoaded', function() {
    const serviceLinks = document.querySelectorAll('.service-link');
    serviceLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const serviceName = this.closest('.service-card').querySelector('h3').textContent;
            openWhatsApp(serviceName);
        });
    });
});
