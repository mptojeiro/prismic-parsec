const form = document.getElementById('networkForm');
const submitBtn = document.getElementById('submitBtn');
const formStatus = document.getElementById('formStatus');

// Comparte la misma URL que el Chatbot
const WEBHOOK_URL = "https://script.google.com/macros/s/AKfycbyBSBrDxSP2hHpCIhcY2gHLQIfmxb56CPXN_g16AaMVyziFUSNh0FRuv-0ddMQB46dq/exec";

if (form) {
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        submitBtn.disabled = true;
        submitBtn.textContent = 'Codificando Perfil...';
        formStatus.style.display = 'none';

        const formData = new FormData(form);
        const data = {
            type: "consultor",
            nombre: formData.get('nombre'),
            email: formData.get('email'),
            linkedin: formData.get('linkedin'),
            cvLink: formData.get('cvLink'),
            especialidad: formData.get('especialidad'),
            problema: formData.get('problema'),
            cliente: formData.get('cliente'),
            disponibilidad: formData.get('disponibilidad')
        };

        const fileInput = document.getElementById('cvFile');
        if (fileInput.files.length > 0) {
            const file = fileInput.files[0];
            
            // Check size (Max 5MB)
            if (file.size > 5 * 1024 * 1024) {
                showStatus('El archivo CV es demasiado grande. El máximo permitido es 5MB.', 'error');
                submitBtn.disabled = false;
                submitBtn.textContent = 'Aplicar a Kinemet Network';
                return;
            }

            submitBtn.textContent = 'Subiendo Archivo Seguro...';
            try {
                const base64 = await readFileAsBase64(file);
                data.file = {
                    name: file.name,
                    mimeType: file.type,
                    base64: base64.split(',')[1] // Remover metadata prefix 'data:application/pdf;base64,'
                };
            } catch (err) {
                showStatus('Error al leer el archivo local. Inténtalo de nuevo o envía solo el link.', 'error');
                submitBtn.disabled = false;
                submitBtn.textContent = 'Aplicar a Kinemet Network';
                return;
            }
        }

        submitBtn.textContent = 'Registrando Consultor...';

        try {
            const response = await fetch(WEBHOOK_URL, {
                method: 'POST',
                // Important: text/plain to avoid CORS preflight complex failures in some older App Script configs
                headers: { 'Content-Type': 'text/plain;charset=utf-8' }, 
                body: JSON.stringify(data)
            });
            
            const result = await response.json();
            
            if (result.status === 'success') {
                showStatus('¡Aplicación enviada con éxito! Has sido incorporado al proceso de revisión interna.', 'success');
                form.reset();
                document.getElementById('fileName').textContent = '';
                submitBtn.textContent = '✓ Aplicación Registrada';
            } else {
                throw new Error(result.message);
            }
        } catch (error) {
            showStatus('Ha ocurrido un error al conectar con Kinemet. Asegúrate de tener conexión a internet o prueba más tarde.', 'error');
            console.error(error);
            submitBtn.disabled = false;
            submitBtn.textContent = 'Aplicar a Kinemet Network';
        }
    });
}

function readFileAsBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
        reader.readAsDataURL(file);
    });
}

function showStatus(msg, type) {
    formStatus.textContent = msg;
    formStatus.style.display = 'block';
    if (type === 'success') {
        formStatus.style.backgroundColor = 'rgba(16, 185, 129, 0.1)';
        formStatus.style.color = '#10b981';
        formStatus.style.border = '1px solid rgba(16, 185, 129, 0.3)';
    } else {
        formStatus.style.backgroundColor = 'rgba(239, 68, 68, 0.1)';
        formStatus.style.color = '#ef4444';
        formStatus.style.border = '1px solid rgba(239, 68, 68, 0.3)';
    }
}
