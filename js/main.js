function link(tipo) {

    let direccion = "";

    switch (tipo) {
        case "w":
            direccion = "https://wa.me/50687633489";
            break;

        case "i":
            direccion = "https://www.instagram.com/encantodecerezo";
            break;

        case "t":
            direccion = "https://www.tiktok.com/@encantodecerezo";
            break;

        case "f":
            direccion = "https://www.facebook.com/people/Encanto-De-Cerezo-S-y-A/61577290823378/";
            break;

        default:
            console.warn("Tipo no reconocido:", tipo);
            return;
    }

    window.open(direccion, "_blank");
}
