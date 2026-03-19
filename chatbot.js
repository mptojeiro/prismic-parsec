class KinemetChatbot {
    constructor() {
        this.isOpen = false;
        this.container = document.getElementById('kp-chatbot-root');
        this.messages = [];
        this.userData = {
            profile: {},
            problem: {},
            complexity: {},
            commercial: {},
            contact: {}
        };
        
        // Paquetes extraidos del docx
        this.packages = {
            'A': {
                name: 'Strategy Activation Sprint',
                description: 'empresas que tienen estrategia pero no consiguen ejecutarla',
                blocks: [
                    'Diagnóstico rápido (entrevistas + revisión estratégica)',
                    'Clarificación estratégica (prioridades, foco, alineación)',
                    'Plan accionable (roadmap, responsables, hitos)',
                    'Activación (kickoff + acompañamiento inicial)'
                ]
            },
            'B': {
                name: 'Growth & Positioning Reset',
                description: 'empresas estancadas o con mensaje poco claro',
                blocks: [
                    'Diagnóstico de crecimiento (oferta, canales, propuesta de valor)',
                    'Reposicionamiento (cliente ideal, mensaje, diferenciación)',
                    'Estrategia de crecimiento (canales, experimentos)',
                    'Plan de ejecución (30-60 días, quick wins, métricas)'
                ]
            },
            'C': {
                name: 'Leadership & Team Alignment',
                description: 'equipos desalineados o con problemas de liderazgo',
                blocks: [
                    'Diagnóstico organizacional (entrevistas, tensiones, roles)',
                    'Claridad de roles y decisiones',
                    'Alineación estratégica del equipo',
                    'Activación (workshop + dinámicas de seguimiento)'
                ]
            },
            'D': {
                name: 'Execution System Setup',
                description: 'empresas sin sistema claro de ejecución',
                blocks: [
                    'Diagnóstico de ejecución (procesos, herramientas, bloqueos)',
                    'Diseño de sistema (metodología, cadencia, herramientas)',
                    'Implementación (setup real + workflows)',
                    'Activación (formación + acompañamiento)'
                ]
            }
        };

        this.nodes = {
            // FASE 1 - APERTURA
            start: {
                messages: ["Voy a hacerte unas preguntas rápidas para entender tu situación y recomendarte la solución más adecuada."],
                options: [{ label: "Empezar diagnóstico", target: "ctx_empresa" }]
            },
            // FASE 2 - CONTEXTO
            ctx_empresa: {
                messages: ["¿Eres freelance, pyme, startup o empresa consolidada?"],
                options: [
                    { label: "Freelance", target: "ctx_team", value: "Freelance", store: {cat:'profile', key:'type'} },
                    { label: "Pyme", target: "ctx_team", value: "Pyme", store: {cat:'profile', key:'type'} },
                    { label: "Startup", target: "ctx_team", value: "Startup", store: {cat:'profile', key:'type'} },
                    { label: "Empresa consolidada", target: "ctx_team", value: "Consolidada", store: {cat:'profile', key:'type'} }
                ]
            },
            ctx_team: {
                messages: ["¿Cuántas personas forman parte del equipo?"],
                options: [
                    { label: "1-5", target: "ctx_rol", value: "1-5", store: {cat:'profile', key:'size'} },
                    { label: "6-20", target: "ctx_rol", value: "6-20", store: {cat:'profile', key:'size'} },
                    { label: "21-50", target: "ctx_rol", value: "21-50", store: {cat:'profile', key:'size'} },
                    { label: "Más de 50", target: "ctx_rol", value: "50+", store: {cat:'profile', key:'size'} }
                ]
            },
            ctx_rol: {
                messages: ["¿Cuál es tu rol en la organización?"],
                options: [
                    { label: "Fundador/a", target: "prob_id", value: "Fundador", store: {cat:'profile', key:'role'} },
                    { label: "CEO / Dirección", target: "prob_id", value: "CEO", store: {cat:'profile', key:'role'} },
                    { label: "Manager", target: "prob_id", value: "Manager", store: {cat:'profile', key:'role'} },
                    { label: "RRHH / Operaciones", target: "prob_id", value: "RRHH/Ops", store: {cat:'profile', key:'role'} },
                    { label: "Otro", target: "prob_id", value: "Otro", store: {cat:'profile', key:'role'} }
                ]
            },
            // FASE 3 - IDENTIFICACIÓN 
            prob_id: {
                messages: ["¿Cuál es el principal reto que queréis resolver ahora mismo?"],
                options: [
                    { label: "Tenemos estrategia pero no conseguimos ejecutarla", target: "ruta_a", value: "A", store: {cat:'problem', key:'main'} },
                    { label: "Crecemos poco o de forma desordenada", target: "ruta_b", value: "B", store: {cat:'problem', key:'main'} },
                    { label: "Posicionamiento no está claro", target: "ruta_b", value: "B", store: {cat:'problem', key:'main'} },
                    { label: "El equipo no está alineado", target: "ruta_c", value: "C", store: {cat:'problem', key:'main'} },
                    { label: "Problemas de liderazgo o decisiones", target: "ruta_c", value: "C", store: {cat:'problem', key:'main'} },
                    { label: "Demasiado caos operativo", target: "ruta_d", value: "D", store: {cat:'problem', key:'main'} },
                    { label: "No lo tengo claro / Combinación", target: "ruta_combo", value: "COMBO", store: {cat:'problem', key:'main'} }
                ]
            },
            // FASE 4 - PROFUNDIZACIÓN
            ruta_a: {
                messages: ["Para entender la falta de ejecución... ¿dónde notas el mayor bloqueo?"],
                options: [
                    { label: "La estrategia no aterriza", target: "comp_areas", value: "No aterriza", store: {cat:'problem', key:'signal'} },
                    { label: "Prioridades y roles difusos", target: "comp_areas", value: "Sin foco", store: {cat:'problem', key:'signal'} },
                    { label: "Proyectos clave se retrasan", target: "comp_areas", value: "Retrasos", store: {cat:'problem', key:'signal'} }
                ]
            },
            ruta_b: {
                messages: ["Sobre crecimiento y posicionamiento, ¿habéis probado canales y el mensaje falla, o no hay cliente ideal claro?"],
                options: [
                    { label: "Canales ineficaces", target: "comp_areas", value: "Mala conversión", store: {cat:'problem', key:'signal'} },
                    { label: "Mensaje y valor confuso", target: "comp_areas", value: "Mensaje confuso", store: {cat:'problem', key:'signal'} },
                    { label: "Mala diferenciación", target: "comp_areas", value: "Sin diferenciación", store: {cat:'problem', key:'signal'} }
                ]
            },
            ruta_c: {
                messages: ["A nivel humano, ¿cuál es el síntoma principal?"],
                options: [
                    { label: "Fricciones entre áreas", target: "comp_areas", value: "Fricciones", store: {cat:'problem', key:'signal'} },
                    { label: "Decisiones y proyectos bloqueados", target: "comp_areas", value: "Mala toma decisiones", store: {cat:'problem', key:'signal'} },
                    { label: "Solapamiento de responsabilidades", target: "comp_areas", value: "Roles", store: {cat:'problem', key:'signal'} }
                ]
            },
            ruta_d: {
                messages: ["En operaciones, ¿qué es lo que más os frena?"],
                options: [
                    { label: "Falta metodología y herramientas", target: "comp_areas", value: "Falta sistema", store: {cat:'problem', key:'signal'} },
                    { label: "Cuellos de botella graves", target: "comp_areas", value: "Cuellos botella", store: {cat:'problem', key:'signal'} },
                    { label: "Pobre disciplina de procesos", target: "comp_areas", value: "Indisciplina", store: {cat:'problem', key:'signal'} }
                ]
            },
            ruta_combo: {
                messages: ["Suele ocurrir. Para agilizar, si tuvieras que combinar dos focos principales de mejora inmediata, ¿cuáles serían?"],
                options: [
                    { label: "Estrategia + Operaciones", target: "comp_areas", value: "A+D", store: {cat:'problem', key:'signal'} },
                    { label: "Crecimiento + Equipo", target: "comp_areas", value: "B+C", store: {cat:'problem', key:'signal'} },
                    { label: "Un poco de todo (Revisión total)", target: "comp_areas", value: "ALL", store: {cat:'problem', key:'signal'} }
                ]
            },
            // FASE 5 - COMPLEJIDAD
            comp_areas: {
                messages: ["Evaluemos la complejidad. ¿Cuántas áreas están afectadas?"],
                options: [
                    { label: "Una", target: "comp_dur", value: 1, store: {cat:'complexity', key:'areas'} },
                    { label: "Varias", target: "comp_dur", value: 2, store: {cat:'complexity', key:'areas'} },
                    { label: "Toda la organización", target: "comp_dur", value: 3, store: {cat:'complexity', key:'areas'} }
                ]
            },
            comp_dur: {
                messages: ["¿Desde cuándo existe el problema?"],
                options: [
                    { label: "< 3 meses", target: "comp_int", value: 1, store: {cat:'complexity', key:'duration'} },
                    { label: "3–12 meses", target: "comp_int", value: 2, store: {cat:'complexity', key:'duration'} },
                    { label: "> 1 año", target: "comp_int", value: 3, store: {cat:'complexity', key:'duration'} }
                ]
            },
            comp_int: {
                messages: ["¿Qué tipo de intervención crees que funcionaría?"],
                options: [
                    { label: "Puntual", target: "comp_link", value: 1, store: {cat:'complexity', key:'intervention'} },
                    { label: "Proyecto (semanas)", target: "comp_link", value: 2, store: {cat:'complexity', key:'intervention'} },
                    { label: "Acompañamiento continuo", target: "comp_link", value: 3, store: {cat:'complexity', key:'intervention'} }
                ]
            },
            comp_link: {
                messages: ["¿Está vinculado a alguna situación empresarial?"],
                options: [
                    { label: "Crecimiento rápido", target: "com_sol", value: "Crecimiento", store: {cat:'complexity', key:'linkedTo'} },
                    { label: "Cambio organizativo", target: "com_sol", value: "Cambio", store: {cat:'complexity', key:'linkedTo'} },
                    { label: "Crisis", target: "com_sol", value: "Crisis", store: {cat:'complexity', key:'linkedTo'} },
                    { label: "Nueva etapa", target: "com_sol", value: "Nueva Etapa", store: {cat:'complexity', key:'linkedTo'} },
                    { label: "No especialmente", target: "com_sol", value: "No", store: {cat:'complexity', key:'linkedTo'} }
                ]
            },
            // FASE 6 - CUALIFICACIÓN
            com_sol: {
                messages: ["Últimas dos preguntas. ¿Qué tipo de solución buscáis externa?"],
                options: [
                    { label: "Solución concreta", target: "com_inv", value: 1, store: {cat:'commercial', key:'solution'} },
                    { label: "Proyecto estratégico", target: "com_inv", value: 3, store: {cat:'commercial', key:'solution'} },
                    { label: "No lo sabemos", target: "com_inv", value: 2, store: {cat:'commercial', key:'solution'} }
                ]
            },
            com_inv: {
                messages: ["¿A qué nivel de inversión y compromiso interno estáis dispuestos?"],
                options: [
                    { label: "Opción ágil (menor coste)", target: "contact_name", value: 1, store: {cat:'commercial', key:'investment'} },
                    { label: "Proyecto intermedio", target: "contact_name", value: 2, store: {cat:'commercial', key:'investment'} },
                    { label: "Solución completa", target: "contact_name", value: 3, store: {cat:'commercial', key:'investment'} }
                ]
            },
            // DATA CAPTURE
            contact_name: {
                messages: ["¡Hecho! Para enviarte el informe final y decirte qué paquete te recomiendo, dime tu nombre y apellidos:"],
                input: { type: "text", target: "contact_email", field: "name", category: "contact", placeholder: "Tu nombre..." }
            },
            contact_email: {
                messages: ["Encantado. ¿Cuál es tu email profesional para mandarte el documento?"],
                input: { type: "email", target: "contact_company", field: "email", category: "contact", placeholder: "email@empresa.com" }
            },
            contact_company: {
                messages: ["Por último, ¿cuál es el nombre de tu empresa?"],
                input: { type: "text", target: "decision_calc", field: "company", category: "contact", placeholder: "Empresa..." }
            },
            // LOGIC CALC
            decision_calc: {
                messages: ["Analizando cruce de variables..."]
            }
        };

        this.initUI();
    }

    initUI() {
        if(!this.container) return;
        this.container.innerHTML = `
            <div class="chatbot-widget">
                <div class="chatbot-header">
                    <div class="header-info">
                        <div class="status-dot"></div>
                        <span>Kinemet Assistant</span>
                    </div>
                    <button class="close-btn" onclick="window.kpChatbot.toggleChat()">×</button>
                </div>
                <div class="chatbot-messages" id="chatbot-messages"></div>
                <div class="chatbot-input">
                    <div id="chatbot-options" class="chatbot-options"></div>
                    <form id="chatbot-form" onsubmit="window.kpChatbot.handleInputSubmit(event)" style="display:none;">
                        <input type="text" id="chatbot-text-input" placeholder="Escribe tu respuesta..." autocomplete="off" required>
                        <button type="submit" class="send-btn">➤</button>
                    </form>
                </div>
            </div>
            <button class="chatbot-launcher" onclick="window.kpChatbot.toggleChat()">
                <span class="launcher-icon" style="filter: brightness(0) invert(1);">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                        <path d="M20 2H4C2.9 2 2 2.9 2 4V22L6 18H20C21.1 18 22 17.1 22 16V4C22 2.9 21.1 2 20 2ZM20 16H5.17L4 17.17V4H20V16Z"/>
                    </svg>
                </span>
            </button>
        `;
        
        this.widget = this.container.querySelector('.chatbot-widget');
        this.messagesContainer = document.getElementById('chatbot-messages');
        this.optionsContainer = document.getElementById('chatbot-options');
        this.inputForm = document.getElementById('chatbot-form');
        this.textInput = document.getElementById('chatbot-text-input');
        
        // Empezamos conversacion de fondo
        this.processNode('start');
    }

    toggleChat(e, overrideUrgency = null) {
        if(e) e.preventDefault();
        this.isOpen = !this.isOpen;
        if (this.isOpen) {
            this.widget.classList.add('open');
            this.scrollToBottom();
        } else {
            this.widget.classList.remove('open');
        }
    }

    async processNode(nodeId) {
        this.currentNodeId = nodeId;
        const node = this.nodes[nodeId];
        
        // Hide inputs
        this.optionsContainer.innerHTML = '';
        this.inputForm.style.display = 'none';

        // Fake processing logic
        if (nodeId === 'decision_calc') {
            await this.showTypingIndicator();
            this.addMessage("⚙️ Generando ruta recomendada...", 'bot');
            setTimeout(() => this.showRecommendation(), 1500);
            return;
        }

        // Show messages
        for (let i = 0; i < node.messages.length; i++) {
            await this.showTypingIndicator();
            this.addMessage(node.messages[i], 'bot');
        }

        if (node.options) {
            this.renderOptions(node.options);
        } else if (node.input) {
            this.inputForm.style.display = 'flex';
            this.textInput.type = node.input.type;
            this.textInput.placeholder = node.input.placeholder;
            this.textInput.value = '';
            setTimeout(() => this.textInput.focus(), 100);
        }
    }

    renderOptions(options) {
        this.optionsContainer.innerHTML = '';
        options.forEach(opt => {
            const btn = document.createElement('button');
            btn.className = 'chat-option-btn';
            btn.textContent = opt.label;
            btn.onclick = () => this.handleOptionClick(opt);
            this.optionsContainer.appendChild(btn);
        });
        this.scrollToBottom();
    }

    handleOptionClick(option) {
        this.addMessage(option.label, 'user');
        
        if (option.store) {
            this.userData[option.store.cat][option.store.key] = option.value;
        }
        
        if (option.value === 'restart') {
            this.messagesContainer.innerHTML = '';
            this.userData = { profile: {}, problem: {}, complexity: {}, commercial: {}, contact: {} };
        }

        this.processNode(option.target);
    }

    handleInputSubmit(e) {
        e.preventDefault();
        const value = this.textInput.value.trim();
        if (!value) return;

        this.addMessage(value, 'user');
        
        const node = this.nodes[this.currentNodeId];
        if (node.input) {
            this.userData[node.input.category][node.input.field] = value;
            this.processNode(node.input.target);
        }
    }

    addMessage(text, sender) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${sender}`;
        // Soporte muy básico para Markdown en negrita
        msgDiv.innerHTML = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
        this.messagesContainer.appendChild(msgDiv);
        this.scrollToBottom();
    }

    async showTypingIndicator() {
        const indicator = document.createElement('div');
        indicator.className = 'message bot typing-indicator';
        indicator.id = 'typing-indicator';
        indicator.innerHTML = '<div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div>';
        this.messagesContainer.appendChild(indicator);
        this.scrollToBottom();

        const delay = Math.random() * 400 + 400; // Rápidos para UX diagnóstico
        await new Promise(r => setTimeout(r, delay));
        indicator.remove();
    }

    scrollToBottom() {
        this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
    }

    // FASE 7 y 8
    async showRecommendation() {
        const comp = this.userData.complexity;
        const comm = this.userData.commercial;
        const prob = this.userData.problem.main; // A, B, C, D, COMBO
        
        let score = (comp.areas || 1) + (comp.duration || 1) + (comp.intervention || 1) + (comm.solution || 1) + (comm.investment || 1);
        
        let decision = 1; // 1 = Paquete, 2 = Combinado, 3 = Personalizado
        
        if (comp.areas === 3 && comp.intervention === 3) decision = 3;
        else if (prob === 'COMBO' && score >= 11) decision = 3;
        else if (score >= 11) decision = 3;
        else if (prob === 'COMBO' || (score >= 8 && score < 11)) decision = 2;
        
        let finalMessages = [];
        
        if (decision === 1) {
            let pkg = this.packages[prob];
            if(!pkg) pkg = this.packages['A'];
            finalMessages.push(`Por lo que nos cuentas, la opción que mejor encaja es **${pkg.name}**.`);
            finalMessages.push(`Está pensado para ${pkg.description}.`);
            finalMessages.push(`Incluye:\n- ${pkg.blocks.join('\n- ')}`);
            finalMessages.push(`Siguiente paso: preparar una propuesta adaptada a la realidad de ${this.userData.contact.company || 'la empresa'}.`);
        } else if (decision === 2) {
            let basePkg = ['A', 'B'].includes(prob) ? this.packages['A'] : this.packages['C'];
            let secPkg = ['A', 'B'].includes(prob) ? this.packages['B'] : this.packages['D'];
            if(prob === 'A' || prob === 'D' || prob === 'COMBO') { basePkg = this.packages['A']; secPkg = this.packages['D']; } 
            
            finalMessages.push(`Detectamos una necesidad combinada debido a la complejidad de ${score} puntos calculada.`);
            finalMessages.push(`La recomendación es una intervención adaptada combinando **${basePkg.name}** y **${secPkg.name}**.`);
            finalMessages.push(`Siguiente paso: revisar vuestro escenario particular para definir prioridades.`);
        } else {
            finalMessages.push(`Por la naturaleza del reto (áreas afectadas y tipo de intervención deseada), lo más recomendable es una **Solución Personalizada**.`);
            finalMessages.push(`Diseño estricto en función de vuestro contexto y prioridades para que el equipo no pierda el foco.`);
            finalMessages.push(`Siguiente paso: coordinar una llamada de alcance directo.`);
        }
        
        for(let msg of finalMessages) {
            await this.showTypingIndicator();
            this.addMessage(msg, 'bot');
        }
        
        // Final CTA
        setTimeout(() => {
            const div = document.createElement('div');
            div.innerHTML = `<a href="#calendly" class="btn btn-primary" onclick="alert('Redirigiendo a reserva de sesión...'); return false;" style="display:block; text-align:center; margin-top:10px; font-size: 0.9rem;">Agendar Sesión Táctica</a>
            <button class="chat-option-btn" style="display:block; margin: 15px auto 0;" onclick="window.kpChatbot.nodes.start.options[0].target='ctx_empresa'; window.kpChatbot.handleOptionClick({label:'Volver a empezar', value:'restart', target:'start'})">Hacer otro diagnóstico</button>`;
            this.messagesContainer.appendChild(div);
            this.scrollToBottom();

            // Enviar a la base de datos y mandar Email Automático
            this.sendDataToWebhook(decision, prob);
        }, 500);
    }

    sendDataToWebhook(decision, prob) {
        // Enlace generado automáticamente tras el despliegue del Web App
        const WEBHOOK_URL = "https://script.google.com/macros/s/AKfycbyBSBrDxSP2hHpCIhcY2gHLQIfmxb56CPXN_g16AaMVyziFUSNh0FRuv-0ddMQB46dq/exec"; 
        
        let packageData = {};
        if (decision === 1) {
            packageData = { 
                type: 'single', 
                name: this.packages[prob]?.name || this.packages['A'].name, 
                description: this.packages[prob]?.description || this.packages['A'].description, 
                blocks: this.packages[prob]?.blocks || this.packages['A'].blocks 
            };
        } else if (decision === 2) {
            let baseName = ['A', 'B'].includes(prob) ? this.packages['A'].name : this.packages['C'].name;
            let secName = ['A', 'B'].includes(prob) ? this.packages['B'].name : this.packages['D'].name;
            if(prob === 'A' || prob === 'D' || prob === 'COMBO') { baseName = this.packages['A'].name; secName = this.packages['D'].name; }
            packageData = { type: 'combo', baseName, secName };
        } else {
            packageData = { type: 'custom' };
        }

        const payload = {
            type: "diagnostico",
            userData: this.userData,
            recommendation: decision === 1 ? "Paquete Concreto: " + packageData.name : (decision === 2 ? "Intervención Combinada" : "Solución 100% Personalizada"),
            packageData: packageData
        };

        if(WEBHOOK_URL !== "URL_DE_TU_GOOGLE_APPS_SCRIPT_AQUI") {
            fetch(WEBHOOK_URL, {
                method: "POST",
                body: JSON.stringify(payload)
            }).catch(e => console.error("Error enviando lead:", e));
        } else {
            console.log("Datos de recolección listos, pero la URL del webhook no está configurada:", payload);
        }
    }
}

document.addEventListener("DOMContentLoaded", () => {
    window.kpChatbot = new KinemetChatbot();
});
