# EchoMini — IA local (fase 1)

La aplicación ofrece un gateway de inferencia local independiente de la IA experimental de Colanode. No indexa documentos automáticamente. El usuario puede seleccionar fuentes de lectura de forma explícita.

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

## Contexto de solo lectura (fase 2)

- Selecciona hasta cinco páginas o bases de datos antes de enviar una consulta.
- Se consulta el contenido sincronizado en el servidor, no el borrador local pendiente.
- Cada lectura verifica el workspace y una colaboración activa sobre el nodo raíz. Una fuente inválida o inaccesible cancela toda la petición antes de contactar al proveedor.
- Las páginas aportan texto de bloques, no archivos ni documentos enlazados. Cada base de datos aporta una muestra ordenada por ID de hasta 25 registros directos, con nombres de campos y opciones de selección; no sigue referencias ni obtiene archivos o usuarios vinculados.
- Máximo de 8000 caracteres por fuente y presupuesto de 24000 para el contexto; los extractos pueden ser parciales. No es una consulta analítica exhaustiva ni búsqueda semántica.
- El modelo recibe los extractos como datos no confiables y se le pide citar por número. La aplicación muestra las fuentes reales suministradas, no verifica automáticamente las citas generadas.
- Sin selección, solo se envía el prompt. No se ejecutan herramientas ni se modifica contenido.

## Pendientes

Chat persistente/multiturno, búsqueda e indexación semántica, operaciones de escritura con autorización y servidor MCP para agentes externos. No están activos en esta fase.
