# EchoMini — IA local (fase 1)

La aplicación ofrece un gateway de inferencia local independiente de la IA experimental de Colanode. No indexa documentos ni entrega acceso a datos del workspace al modelo.

## Docker Desktop en Windows

1. Actualiza el repositorio local con `git pull --ff-only` para recibir los cambios de Compose. Ejecuta `build.bat`.
2. Inicia Ollama o el servidor local de LM Studio y descarga/carga un modelo de chat.
3. El servidor del proveedor debe ser accesible desde el contenedor. Para Ollama, configura OLLAMA_HOST según tu red Docker; en LM Studio activa la opción de servir en red local si hace falta. Restringe el acceso con el firewall; no publiques estos puertos en Internet.
4. En EchoMini, abre Configuración → IA local. Elige el proveedor, pulsa Conectar y cargar modelos, selecciona un modelo y envía una instrucción.

## Configuración del despliegue

El Compose de desarrollo habilita IA local; en instalaciones sin Compose se requiere ECHOMINI_AI_LOCAL_ENABLED=true.

- ECHOMINI_OLLAMA_URL: URL base compatible con OpenAI. Docker: http://host.docker.internal:11434/v1.
- ECHOMINI_LMSTUDIO_URL: Docker: http://host.docker.internal:1234/v1.
- ECHOMINI_OLLAMA_TOKEN y ECHOMINI_LMSTUDIO_TOKEN: tokens opcionales, solo en servidor.
- Fuera de Docker, el gateway usa por defecto 127.0.0.1 en ambos proveedores.
- ECHOMINI_AI_LOCAL_ENABLED=false desactiva las llamadas.

La URL se controla exclusivamente en el despliegue. Los clientes solo seleccionan uno de los proveedores conocidos. No hay fallback a OpenAI, redirecciones HTTP, lectura automática de documentos, ejecución de herramientas ni almacenamiento del prompt/respuesta en EchoMini.

El endpoint requiere cuenta y workspace autenticados, rol administrador/propietario, limita el tamaño de la entrada y respuesta, establece timeouts y limita la concurrencia a dos peticiones por instancia y una por cuenta. El proveedor puede mantener sus propios logs. Configura sus opciones de privacidad.

## Pendientes

Chat persistente/multiturno, indexación semántica, herramientas con permisos de documento y servidor MCP para agentes externos. No están activos en esta fase.
