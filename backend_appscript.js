// ==========================================
// KINEMET PARTNERS - WEBHOOK UNIFICADO
// ==========================================

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const doc = SpreadsheetApp.getActiveSpreadsheet();
    
    // Rutear la petición al método adecuado según el formulario
    if (data.type === "consultor") {
      return handleConsultor(data, doc);
    } else {
      return handleDiagnostico(data, doc);
    }
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({"status": "error", "message": error.toString()}))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// ------------------------------------------
// LÓGICA RED DE CONSULTORES (KINEMET NETWORK)
// ------------------------------------------
function handleConsultor(data, doc) {
  let sheet = doc.getSheetByName("Consultores");
  if (!sheet) {
    sheet = doc.insertSheet("Consultores");
    sheet.appendRow(["Timestamp", "Nombre", "Email", "LinkedIn", "CV / Portfolio", "Especialidad", "Problema que resuelve", "Tipo de cliente", "Disponibilidad", "Estado"]);
    sheet.getRange("A1:J1").setFontWeight("bold");
    sheet.setFrozenRows(1);
  }
  
  let cvUrl = data.cvLink || "";
  
  // Guardar archivo codificado en Base64 directamente en Google Drive
  if (data.file && data.file.base64) {
    try {
      const folderIterator = DriveApp.getFoldersByName("Kinemet Network CVs");
      let folder;
      if (folderIterator.hasNext()) {
        folder = folderIterator.next();
      } else {
        folder = DriveApp.createFolder("Kinemet Network CVs");
      }
      
      const blob = Utilities.newBlob(Utilities.base64Decode(data.file.base64), data.file.mimeType, data.file.name);
      const newFile = folder.createFile(blob);
      newFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      cvUrl = newFile.getUrl();
    } catch(e) {
      cvUrl = "Error guardando archivo en Drive: " + e.toString();
    }
  }
  
  sheet.appendRow([
    new Date(),
    data.nombre || "",
    data.email || "",
    data.linkedin || "",
    cvUrl,
    data.especialidad || "",
    data.problema || "",
    data.cliente || "",
    data.disponibilidad || "",
    "En revisión"
  ]);
  
  return ContentService.createTextOutput(JSON.stringify({"status": "success"})).setMimeType(ContentService.MimeType.JSON);
}

// ------------------------------------------
// LÓGICA DIAGNÓSTICO ESTRATÉGICO (CHATBOT)
// ------------------------------------------
function handleDiagnostico(data, doc) {
  let sheet = doc.getSheetByName("Kinemet Chatbot Data");
  if (!sheet) {
    sheet = doc.getSheets()[0];
  }
  
  const date = new Date();
  const contact = data.userData?.contact || {};
  const profile = data.userData?.profile || {};
  const problem = data.userData?.problem || {};
  const complexity = data.userData?.complexity || {};
  const commercial = data.userData?.commercial || {};
  const recommendation = data.recommendation || "No detectada"; 
  
  sheet.appendRow([date, contact.name || "N/A", contact.email || "N/A", contact.company || "N/A", profile.type || "N/A", profile.size || "N/A", profile.role || "N/A", problem.main || "N/A", problem.signal || "N/A", complexity.areas || "N/A", complexity.duration || "N/A", complexity.intervention || "N/A", commercial.solution || "N/A", commercial.investment || "N/A", recommendation]);

  // Ejecutar plantilla de correo
  if (contact.email && contact.email !== "N/A") {
    enviarCorreoPropuesta(contact.name, contact.email, recommendation, data.packageData);
  }
  
  return ContentService.createTextOutput(JSON.stringify({"status": "success"})).setMimeType(ContentService.MimeType.JSON);
}

function enviarCorreoPropuesta(nombre, email, recomendacion, packageData) {
  const subject = `Tu Diagnóstico Estratégico Kinemet | Reporte Inmediato`;
  
  let packageHTML = "";
  if (packageData && packageData.type === 'single') {
    packageHTML = `<h3>${packageData.name}</h3><p style="color: #64748b; font-style: italic;">Para ${packageData.description}</p><ul>${packageData.blocks.map(b => `<li style="margin-bottom: 8px;">${b}</li>`).join('')}</ul>`;
  } else if (packageData && packageData.type === 'combo') {
    packageHTML = `<h3 style="color: #0f172a;">Solución Híbrida Activa</h3><p>Hemos detectado una necesidad transversal sistémica que requiere unir el paquete de <strong>${packageData.baseName}</strong> con metodologías de <strong>${packageData.secName}</strong>.</p>`;
  } else {
    packageHTML = `<h3 style="color: #0f172a;">Solución Estratégica Personalizada</h3><p>Por la magnitud transversal y complejidad del reto, desarrollaremos un proyecto iterativo a medida estrictamente para vuestra organización.</p>`;
  }
  
  const htmlBody = `
    <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1e293b; line-height: 1.6;">
      <div style="background-color: #0a0e17; padding: 40px 30px; text-align: center; border-radius: 8px 8px 0 0;">
        <h1 style="color: #ffffff; margin: 0; font-weight: 800; letter-spacing: -0.5px;">Kinemet<span style="color: #3b82f6;">.</span></h1>
      </div>
      <div style="padding: 40px 30px; background-color: #ffffff; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 8px 8px;">
        <h2 style="color: #0f172a; margin-top: 0; font-size: 1.5rem;">Hola${nombre ? ', ' + nombre : ''},</h2>
        <p>Gracias por completar nuestro diagnóstico interactivo. Tu tiempo es valioso, así que vamos directo al grano.</p>
        <div style="background-color: #f8fafc; padding: 30px; border-radius: 8px; margin: 30px 0; border-left: 4px solid #3b82f6;">
          <h2 style="color: #3b82f6; margin-top: 0; font-size: 1.1rem; text-transform: uppercase;">Ruta Recomendada</h2>
          ${packageHTML}
        </div>
        <div style="text-align: center; margin: 40px 0;">
          <a href="https://calendly.com/kinemet" style="background-color: #3b82f6; color: #ffffff; padding: 16px 32px; text-decoration: none; border-radius: 6px; font-weight: 600; display: inline-block;">Agendar Sesión Privada</a>
        </div>
      </div>
    </div>
  `;
  
  MailApp.sendEmail({ to: email, subject: subject, htmlBody: htmlBody, name: "Kinemet Partners" });
}
