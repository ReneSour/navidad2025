# Instrucciones de Despliegue en Amazon S3

Este juego está diseñado para ser una página estática, por lo que alojarlo en S3 es muy sencillo y económico.

## Pasos para subir tu juego:

1.  **Inicia sesión en AWS Console** y ve al servicio **S3**.
2.  **Crea un Bucket**:
    *   Dale un nombre único (ej. `juego-navidad-2025`).
    *   Desactiva "Block all public access" (Bloquear todo el acceso público) para que la gente pueda verlo.
    *   Acepta la advertencia de seguridad.
3.  **Sube los archivos**:
    *   Sube todos los archivos de la carpeta `juego_navidad`:
        *   `index.html`
        *   `style.css`
        *   `script.js`
        *   `arequipa_background.png`
        *   `cdmx_background.png`
        *   `buenos_aires_background.png`
        *   `orlando_background.png`
4.  **Configura el Alojamiento Web Estático**:
    *   Ve a la pestaña **Properties** (Propiedades) del bucket.
    *   Baja hasta el final a "Static website hosting".
    *   Dale a "Edit", selecciona "Enable".
    *   En "Index document", escribe `index.html`.
    *   Guarda los cambios.
5.  **Política de Permisos (Bucket Policy)**:
    *   Ve a la pestaña **Permissions** (Permisos).
    *   En "Bucket policy", pega esto (cambiando `TU-NOMBRE-DE-BUCKET` por el nombre real):
    ```json
    {
        "Version": "2012-10-17",
        "Statement": [
            {
                "Sid": "PublicReadGetObject",
                "Effect": "Allow",
                "Principal": "*",
                "Action": "s3:GetObject",
                "Resource": "arn:aws:s3:::TU-NOMBRE-DE-BUCKET/*"
            }
        ]
    }
    ```
6.  **¡Listo!**
    *   Vuelve a "Properties" -> "Static website hosting".
    *   Ahí verás la URL de tu juego (ej. `http://juego-navidad-2025.s3-website-us-east-1.amazonaws.com`).
    *   ¡Ese es el link que enviarás a tus amigos!

## Probando el juego
*   Abre el link en tu celular.
*   Juega tocando la pantalla.
*   Cuando pierdas, toma un screenshot de la "postal" y envíalo.
