document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('contact-form');
    const fldNacimiento = document.getElementById('fld-nacimiento');
    const fldEdad = document.getElementById('fld-edad');
    const fldIngreso = document.getElementById('fld-ingreso');
    const ingresoDisplay = document.getElementById('ingreso-display');
    function calcularEdad(fecha) {
        if (!fecha) return '';
        const hoy = new Date();
        const n = new Date(fecha);
        let edad = hoy.getFullYear() - n.getFullYear();
        const m = hoy.getMonth() - n.getMonth();
        if (m < 0 || (m === 0 && hoy.getDate() < n.getDate())) edad--;
        return edad < 0 ? '' : String(edad);
    }
    function formatCRC(value) {
        const v = Number(value) || 0;
        return v.toLocaleString('es-CR', { style: 'currency', currency: 'CRC', minimumFractionDigits: 0 });
    }
    ingresoDisplay.textContent = formatCRC(fldIngreso.value);
    fldIngreso.addEventListener('input', function () { ingresoDisplay.textContent = formatCRC(this.value); });
    fldNacimiento.addEventListener('change', function () {
        const edad = calcularEdad(this.value);
        fldEdad.value = edad;
    });
    if (form) {
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            const nombre = (form.querySelector('input[name="Nombre"]') || {}).value.trim();
            const correo = (form.querySelector('input[name="Correo"]') || {}).value.trim();
            const nacimiento = (form.querySelector('input[name="Nacimiento"]') || {}).value;
            const edad = (form.querySelector('input[name="Edad"]') || {}).value || calcularEdad(nacimiento);
            const ingreso = (form.querySelector('input[name="Ingreso"]') || {}).value;
            const generoNode = form.querySelector('input[name="Genero"]:checked');
            const genero = generoNode ? generoNode.value : '';
            const gradoSelect = form.querySelector('select[name="Grado"]');
            const grados = gradoSelect ? Array.from(gradoSelect.selectedOptions).map(o => o.value).join(', ') : '';
            const mensaje = (form.querySelector('textarea[name="Mensaje"]') || {}).value.trim();
            if (!nombre || !correo || !mensaje || !nacimiento || !genero || !grados) {
                alert('Por favor complete todos los campos requeridos.');
                return;
            }
            const to = (form.getAttribute('action') || 'mailto:acordero9428@hotmail.com').replace(/^mailto:/i, '').split('?')[0];
            const subject = `Contacto - ${nombre}`;
            const bodyLines = [
                `Nombre: ${nombre}`,
                `Email: ${correo}`,
                `Fecha de nacimiento: ${nacimiento}`,
                `Edad: ${edad}`,
                `Rango de ingreso: ${formatCRC(ingreso)}`,
                `Género: ${genero}`,
                `Grado académico: ${grados}`,
                '',
                'Mensaje:',
                mensaje,
                '',
                'Enviado desde formulario web: Encanto de Cerezo S&A'
            ];
            const mailto = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join('\n'))}`;
            window.location.href = mailto;
        });
    }
});
