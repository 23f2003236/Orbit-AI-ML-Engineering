registerChapter({
  "id": "docker",
  "icon": "🐳",
  "level": "L6",
  "name": "Docker",
  "desc": "Package a model, manage its storage and connect local services with predictable builds.",
  "intro": [
    "An image packages an application and its user-space dependencies. Starting it creates a container. Deleting a container can discard its writable layer, so decide where the model and user data should live.",
    "Run two independent containers from one image and identify exactly which files must persist.",
    "Dockerfile → build → image → run → container"
  ],
  "lessons": [
    {
      "title": "Why Docker?",
      "definition": "Containerization isolates a process and gives it a packaged filesystem while sharing the host kernel.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Find the boundary of reproducibility"
        },
        {
          "p": "An API passes on your laptop but fails in CI because a numerical dependency differs. A virtual environment separates Python packages. A container image also carries user-space libraries, the interpreter, application files and startup defaults. A container runs a process using that image under a compatible host kernel."
        },
        {
          "flow": [
            [
              "Sources",
              "Code and dependencies"
            ],
            [
              "Build",
              "Package user space"
            ],
            [
              "Image",
              "Versioned filesystem"
            ],
            [
              "Run",
              "Process on a host"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Trace the container"
        },
        {
          "p": "Install a compatible Docker environment and start its engine. Run the checks below. The first distinguishes an installed client from a reachable engine. The second downloads a Python base image if absent and prints the interpreter version from inside an isolated process. Compare it with python --version on the host. The --rm option discards this temporary container after exit."
        },
        {
          "lang": "powershell",
          "label": "Prerequisite · Docker Engine or Docker Desktop using Linux containers",
          "code": "# Verify Docker Engine/context and run a disposable Python container\ndocker version\ndocker context show\ndocker run --rm python:3.13-slim python --version"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "What still varies across machines"
        },
        {
          "p": "Operating system family, CPU architecture, available RAM, GPU drivers, mounts, environment and external services still matter. A Linux image on Windows commonly runs via a Linux virtual machine. A CUDA-enabled image needs appropriate host support. Record platform, base digest, model and dependency versions in reproducibility reports."
        },
        {
          "iq": [
            {
              "q": "When might a venv be sufficient?",
              "a": "For a small local Python exercise with no special system libraries, it is simpler. Package an image once the environment crosses machines or needs controlled deployment."
            }
          ]
        },
        {
          "task": "The CLI reports a client version but cannot contact the daemon. Should you edit the Dockerfile?",
          "solution": "First verify that the engine is running and that the selected Docker context points to it. No application build has started."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://docs.docker.com/get-started/docker-overview/\">docs.docker.com ↗</a>"
        }
      ],
      "tags": [
        "containers",
        "environment parity",
        "build context"
      ],
      "mins": 7,
      "check": [
        "Does an image supply the host GPU driver by itself?",
        "No",
        "Yes",
        "The container still relies on compatible hardware and host integration.",
        1
      ],
      "quiz": [
        "Why Docker?",
        [
          "A Dockerfile lists instructions for constructing an image and declaring defaults.",
          "Containerization isolates a process and gives it a packaged filesystem while sharing the host kernel.",
          "A volume stores data separately from a container’s temporary writable layer."
        ],
        1
      ],
      "workshop": {
        "block": 7,
        "line": 2,
        "guide": {}
      }
    },
    {
      "title": "Images vs Containers",
      "definition": "An image is a reusable template. A container is an instance with its own runtime state.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Follow a file across restarts"
        },
        {
          "p": "An image is a read-only template with content-addressed layers and configuration. A container adds its own writable layer and runtime state. Two containers from the same image can share underlying image data while seeing different changes to files created after launch."
        },
        {
          "flow": [
            [
              "Image",
              "Python base"
            ],
            [
              "Container A",
              "Creates /tmp/run"
            ],
            [
              "Restart A",
              "File persists"
            ],
            [
              "Fresh B",
              "File absent"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Trace the container"
        },
        {
          "p": "The first command creates a named container, writes a tiny marker and exits. Inspect the changed files with docker diff. Starting that stopped container reruns its original command against the same writable layer. A separate run creates a different container. It will not find the marker unless a shared mount supplies it."
        },
        {
          "lang": "powershell",
          "label": "Run in a disposable Docker environment",
          "code": "# Write a file inside a named container and inspect its layer diff\ndocker run --name marker-demo python:3.13-slim python -c \"open('/tmp/run','w').write('ok')\"\ndocker diff marker-demo\n# Restart existing container vs running a fresh container without /tmp/run\ndocker start -a marker-demo\ndocker run --rm python:3.13-slim python -c \"import os; print(os.path.exists('/tmp/run'))\""
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Choose a lifecycle deliberately"
        },
        {
          "p": "Stopping a container keeps its writable layer. Removing the container removes that layer. The underlying image remains available unless separately deleted. Treat inference replicas as replaceable and move durable checkpoints and audit records to appropriate storage. For a database, plan backups and restoration independently of the container lifecycle."
        },
        {
          "iq": [
            {
              "q": "What does docker ps miss by default?",
              "a": "Exited containers. Use docker ps -a to see stopped instances, exit codes and names while investigating startup problems."
            }
          ]
        },
        {
          "task": "Predict the final line from the fresh process below.",
          "solution": "False. No mount carries the file from marker-demo into the new container. Use a different name if one already exists."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-an-image/\">docs.docker.com ↗</a>"
        }
      ],
      "tags": [
        "image layers",
        "container lifecycle",
        "copy-on-write"
      ],
      "mins": 7,
      "check": [
        "Which command resumes the original named instance?",
        "docker start marker-demo",
        "docker run python:3.13-slim",
        "Run creates another container. Start uses an existing one.",
        0
      ],
      "quiz": [
        "Images vs Containers",
        [
          "Building creates an image. Running starts a process from that image with selected options.",
          "A container registry stores and distributes tagged images and content-addressed versions.",
          "An image is a reusable template. A container is an instance with its own runtime state."
        ],
        2
      ],
      "workshop": {
        "block": 7,
        "line": 2,
        "guide": {}
      }
    },
    {
      "title": "Writing a Dockerfile",
      "definition": "A Dockerfile lists instructions for constructing an image and declaring defaults.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Package the model and its prediction code"
        },
        {
          "p": "A Dockerfile is a set of build instructions. FROM selects a base. WORKDIR sets the current directory for later commands. COPY reads paths relative to the build context. RUN executes while building. CMD gives the default process when a container starts. Put model training in a separate controlled step."
        },
        {
          "flow": [
            [
              "Base",
              "Python 3.13"
            ],
            [
              "Dependencies",
              "Install requirements"
            ],
            [
              "Payload",
              "Code and model.json"
            ],
            [
              "Startup",
              "Uvicorn on 8000"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Trace the container"
        },
        {
          "p": "Run python model.py in the QueueWise folder first if regenerating the artifact. Dependency files are copied before frequently edited application files. When only app.py changes, the dependency layer can usually be reused. The exec-form CMD starts the server without an extra shell interpreting arguments. The numeric user runs without root privileges."
        },
        {
          "lang": "text",
          "label": "Minimal Dockerfile · the companion also includes a two-stage build",
          "code": "FROM python:3.13-slim\nWORKDIR /srv\nCOPY requirements.txt .\nRUN python -m pip install --no-cache-dir -r requirements.txt\nCOPY app.py model.py model.json ./\nUSER 10001:10001\nEXPOSE 8000\nCMD [\"python\",\"-m\",\"uvicorn\",\"app:app\",\"--host\",\"0.0.0.0\",\"--port\",\"8000\"]"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Keep the context narrow"
        },
        {
          "p": "The companion .dockerignore allows only required files. Do not send virtual environments, private data or credentials into the build context. Removing a sensitive file in a later layer does not guarantee earlier layers lack it. EXPOSE documents a port. It does not publish it on the host. For repeatable releases record a reviewed base digest and resolve transitive dependencies."
        },
        {
          "iq": [
            {
              "q": "Why is Uvicorn bound to 0.0.0.0 in the container?",
              "a": "It must listen on the container’s network interface for forwarded traffic. The host publish address separately determines external exposure."
            }
          ]
        },
        {
          "task": "Move COPY app.py above the dependency installation and edit a comment in app.py. Which cache reuse might you lose?",
          "solution": "The changed source invalidates that copy and can force dependent install steps to rebuild. Keep slow stable steps earlier."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://docs.docker.com/reference/dockerfile/\">docs.docker.com ↗</a>"
        }
      ],
      "tags": [
        "Dockerfile",
        "build cache",
        "non-root user"
      ],
      "mins": 8,
      "check": [
        "When does CMD normally execute?",
        "When starting a container",
        "During docker build",
        "RUN performs build-time work. CMD supplies the runtime default.",
        1
      ],
      "quiz": [
        "Writing a Dockerfile",
        [
          "A Dockerfile lists instructions for constructing an image and declaring defaults.",
          "Building creates an image. Running starts a process from that image with selected options.",
          "A multi-stage build copies selected outputs from a build environment into a separate runtime image."
        ],
        0
      ],
      "workshop": {
        "block": 7,
        "line": 1,
        "guide": {}
      }
    },
    {
      "title": "Build & Run",
      "definition": "Building creates an image. Running starts a process from that image with selected options.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Prove that the built image actually serves"
        },
        {
          "p": "A successful build proves the instructions completed. It says little about whether the server can read the model, bind a socket or return a prediction. Build the companion from the directory containing the Dockerfile. The final dot supplies that directory as the build context."
        },
        {
          "flow": [
            [
              "Build",
              "queuewise:local"
            ],
            [
              "Start",
              "8001 → 8000"
            ],
            [
              "Readiness",
              "GET /ready"
            ],
            [
              "Verify",
              "Known prediction"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Trace the container"
        },
        {
          "p": "The run command maps loopback port 8001 on the host to 8000 inside the container. Detached mode returns control to the terminal. Allow a moment for startup. Check /ready and post the known ticket. Expect qw-1, score near 0.33644 and review true. A 200 on health alone would not test feature extraction."
        },
        {
          "lang": "powershell",
          "label": "QueueWise directory · use a free host port",
          "code": "# Build local image and run detached container on host port 8001\ndocker build -t queuewise:local .\ndocker run -d --rm --name qw-demo -p 127.0.0.1:8001:8000 queuewise:local\n# Check logs, test /ready and /v1/predict endpoints, then stop\ndocker logs qw-demo\nInvoke-RestMethod http://127.0.0.1:8001/ready\n# Send sample JSON prediction request and stop detached container\nInvoke-RestMethod http://127.0.0.1:8001/v1/predict -Method Post -ContentType application/json -Body '{\"wait_minutes\":42,\"repeats\":2}'\ndocker stop qw-demo"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Localize failure in order"
        },
        {
          "p": "If startup fails, inspect docker ps -a, docker logs and the process exit status. A missing model file often points to the build context. A running container with a refused connection may have a mismatched internal port or a process bound only to its own loopback. Stop this example after testing. The --rm flag cleans up the stopped container."
        },
        {
          "iq": [
            {
              "q": "Why rebuild when model.json changes on the host?",
              "a": "COPY embedded a snapshot in the image. Without a mount or external loader, the running container cannot see later changes to the build directory."
            }
          ]
        },
        {
          "task": "Port 8001 is occupied. What adjustment preserves the internal server configuration?",
          "solution": "Publish 127.0.0.1:8010:8000 instead and use 8010 in both client URLs."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://docs.docker.com/engine/containers/run/\">docs.docker.com ↗</a>"
        }
      ],
      "tags": [
        "port mapping",
        "logs",
        "smoke tests"
      ],
      "mins": 7,
      "check": [
        "Which port should the host client use in the example?",
        "8001",
        "8000",
        "Published mappings list the host port before the container port.",
        0
      ],
      "quiz": [
        "Build & Run",
        [
          "Container networking provides isolated interfaces, service discovery and explicit port exposure.",
          "A multi-stage build copies selected outputs from a build environment into a separate runtime image.",
          "Building creates an image. Running starts a process from that image with selected options."
        ],
        2
      ],
      "workshop": {
        "block": 7,
        "line": 2,
        "guide": {}
      }
    },
    {
      "title": "Volumes & Persistence",
      "definition": "A volume stores data separately from a container’s temporary writable layer.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Choose where state should live"
        },
        {
          "p": "A checkpoint must survive a training process being replaced. A writable container layer is a poor home for that requirement. A named volume is storage managed by Docker. A bind mount exposes a selected host path to the container. A model baked into the image is instead part of a particular release."
        },
        {
          "flow": [
            [
              "Writer",
              "Temporary process"
            ],
            [
              "Volume",
              "qw-demo-data"
            ],
            [
              "Writer exits",
              "Data remains"
            ],
            [
              "Reader",
              "Read-only mount"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Trace the container"
        },
        {
          "p": "The example creates a named volume and writes a small marker. The second container mounts the same volume read-only and prints that marker. Both containers are temporary. The volume remains until you deliberately remove it. Use a fresh name in a local sandbox to avoid mixing examples with important data."
        },
        {
          "lang": "powershell",
          "label": "Two temporary containers sharing a named volume",
          "code": "# Create a named volume and persist a version file from a writer\ndocker volume create qw-demo-data\ndocker run --rm -v qw-demo-data:/data python:3.13-slim python -c \"open('/data/version','w').write('qw-1')\"\n# Mount the volume read-only in another container and inspect metadata\ndocker run --rm -v qw-demo-data:/data:ro python:3.13-slim python -c \"print(open('/data/version').read())\"\ndocker volume inspect qw-demo-data"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Separate durability from availability"
        },
        {
          "p": "A local volume does not automatically move to another machine. Shared deployments often fetch a versioned artifact from object storage, verify it and expose it locally as read-only. Mounting an empty host directory on /srv hides the application files already there. Mount only the intended artifact path and enforce appropriate ownership."
        },
        {
          "iq": [
            {
              "q": "When is a bind mount preferable?",
              "a": "During local editing or when a specific host path is part of the workflow. Portability decreases because another machine must supply the same data and permissions."
            }
          ]
        },
        {
          "task": "A replacement replica on a second host sees no model. How would you redesign distribution?",
          "solution": "Package immutable weights with the release or fetch an explicit artifact version at startup. Confirm readiness only after loading and validation."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://docs.docker.com/engine/storage/volumes/\">docs.docker.com ↗</a>"
        }
      ],
      "tags": [
        "bind mount",
        "named volume",
        "model storage"
      ],
      "mins": 8,
      "check": [
        "Does --rm remove the named volume used here?",
        "No",
        "Yes",
        "The named volume has a lifecycle separate from the temporary container.",
        1
      ],
      "quiz": [
        "Volumes & Persistence",
        [
          "Compose describes multiple related services, networks and volumes in one configuration.",
          "A volume stores data separately from a container’s temporary writable layer.",
          "A multi-stage build copies selected outputs from a build environment into a separate runtime image."
        ],
        1
      ],
      "workshop": {
        "block": 7,
        "line": 5,
        "guide": {}
      }
    },
    {
      "title": "Networking",
      "definition": "Container networking provides isolated interfaces, service discovery and explicit port exposure.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Connect a client container to an API"
        },
        {
          "p": "A frontend container calls localhost:8000 and gets a refusal even though the API works from the host. In ordinary isolated container networking, localhost refers to the calling container. Place both processes on the same user-defined bridge network and resolve the API by its container name."
        },
        {
          "flow": [
            [
              "Client",
              "Python process"
            ],
            [
              "DNS",
              "qw-api"
            ],
            [
              "Bridge",
              "Internal 8000"
            ],
            [
              "Server",
              "GET /ready"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Trace the container"
        },
        {
          "p": "The example publishes no host port. The client container uses http://qw-api:8000 because the server listens on 8000 internally. It should print a JSON response with ready true. Name resolution inside the Docker network does not add the same hostname to a developer’s laptop or an external browser."
        },
        {
          "lang": "powershell",
          "label": "Use the image built earlier · wait until Uvicorn starts",
          "code": "# Create an isolated bridge network and attach the API container\ndocker network create qw-lab-network\ndocker run --rm -d --name qw-api --network qw-lab-network queuewise:local\n# Reach qw-api by container DNS from a sibling container, then stop\ndocker logs qw-api\ndocker run --rm --network qw-lab-network python:3.13-slim python -c \"import urllib.request as u; print(u.urlopen('http://qw-api:8000/ready',timeout=3).read())\"\ndocker stop qw-api"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Trace the actual caller"
        },
        {
          "p": "JavaScript downloaded from a frontend container executes in the user’s browser. That browser usually cannot resolve qw-api. Give it a reachable HTTPS API URL or proxy API requests through the frontend origin. Keep internal databases off public host mappings. Use timeouts because name resolution does not guarantee application readiness."
        },
        {
          "iq": [
            {
              "q": "Why avoid hardcoding a container IP?",
              "a": "Addresses can change when containers are recreated. A service name remains the intended connection point across replacements."
            }
          ]
        },
        {
          "task": "A host mapping is 9000:8000. What port should another container use on the same bridge?",
          "solution": "It connects to qw-api:8000. Port 9000 belongs to the host-facing path."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://docs.docker.com/engine/network/\">docs.docker.com ↗</a>"
        }
      ],
      "tags": [
        "bridge network",
        "DNS",
        "localhost"
      ],
      "mins": 7,
      "check": [
        "Where does 127.0.0.1 point from a separate client container?",
        "The client container itself",
        "The API container automatically",
        "The loopback device belongs to the current network namespace.",
        0
      ],
      "quiz": [
        "Networking",
        [
          "Container networking provides isolated interfaces, service discovery and explicit port exposure.",
          "A container registry stores and distributes tagged images and content-addressed versions.",
          "Compose describes multiple related services, networks and volumes in one configuration."
        ],
        0
      ],
      "workshop": {
        "block": 7,
        "line": 2,
        "guide": {}
      }
    },
    {
      "title": "Docker Compose",
      "definition": "Compose describes multiple related services, networks and volumes in one configuration.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Coordinate startup with a health check"
        },
        {
          "p": "The companion defines two services. api builds QueueWise and publishes port 8000 on loopback. smoke runs a one-shot Python request from a second container. Compose creates a shared network, and service names become hostnames there. Stop any previous process occupying host port 8000 before starting."
        },
        {
          "flow": [
            [
              "Compose",
              "Read service graph"
            ],
            [
              "API",
              "Start Uvicorn"
            ],
            [
              "Health check",
              "Wait for /ready"
            ],
            [
              "Smoke",
              "Call api:8000"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Trace the container"
        },
        {
          "p": "Read compose.yaml before running it. The API health check runs inside its own container, so it uses 127.0.0.1. The smoke service uses api. A dependency with condition service_healthy waits for a successful health check. An exited smoke container with exit code zero is expected. The API should keep running."
        },
        {
          "lang": "powershell",
          "label": "Run beside the supplied compose.yaml",
          "code": "# Validate Compose file, build images, and start services detached\ndocker compose config\ndocker compose up --build -d\n# Inspect service status, view API/smoke logs, and tear down\ndocker compose ps -a\ndocker compose logs api smoke\ndocker compose down"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "A startup dependency is temporary"
        },
        {
          "p": "A service can fail after startup. Add bounded retries, deadlines and reconnect logic to long-lived consumers. Inspect docker compose config before deployment, particularly interpolated paths and variables. The config output may contain sensitive settings in other projects. Keep release credentials outside shared files."
        },
        {
          "iq": [
            {
              "q": "What does docker compose down do in this exercise?",
              "a": "It stops and removes this Compose project’s service containers and its managed network. It does not remove the built image by default. Run it only for your local exercise."
            }
          ]
        },
        {
          "task": "Change the smoke URL to localhost:8000 while keeping the health check intact. Predict the symptom.",
          "solution": "The API becomes healthy, but the separate smoke process tries its own loopback and exits with an error. The setup distinguishes service readiness from client routing."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://docs.docker.com/compose/gettingstarted/\">docs.docker.com ↗</a>"
        }
      ],
      "tags": [
        "Compose",
        "healthcheck",
        "service discovery"
      ],
      "mins": 7,
      "check": [
        "Does starting a process guarantee its model has loaded?",
        "No",
        "Yes",
        "A process can start before its dependencies are ready. A readiness check should include initialization.",
        0
      ],
      "quiz": [
        "Docker Compose",
        [
          "Compose describes multiple related services, networks and volumes in one configuration.",
          "A volume stores data separately from a container’s temporary writable layer.",
          "Container networking provides isolated interfaces, service discovery and explicit port exposure."
        ],
        0
      ],
      "workshop": {
        "block": 7,
        "line": 2,
        "guide": {}
      }
    },
    {
      "title": "Multi-stage Builds",
      "definition": "A multi-stage build copies selected outputs from a build environment into a separate runtime image.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Separate build tools from the serving image"
        },
        {
          "p": "Some Python packages need compilers, headers or build tools that never serve a request. A multi-stage build lets one stage assemble dependencies and a second stage copy selected outputs. Only files copied into the final stage are part of its filesystem lineage. The companion builds wheels and installs them offline in the second stage."
        },
        {
          "flow": [
            [
              "Builder",
              "Resolve packages"
            ],
            [
              "Artifact",
              "Wheels or venv"
            ],
            [
              "Runtime",
              "Copy selected files"
            ],
            [
              "Smoke test",
              "Import and predict"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Trace the container"
        },
        {
          "p": "The example below copies a virtual environment at the same absolute path between matching Python images. This matters because installed entry points can have absolute paths and compiled extensions depend on the interpreter and system ABI. Keep the Python build, architecture and system libraries compatible. Copying source from a builder does not automatically bring along linked native libraries."
        },
        {
          "lang": "text",
          "label": "Alternative Dockerfile · copy a virtual environment between matching bases",
          "code": "FROM python:3.13-slim AS builder\nWORKDIR /src\nCOPY requirements.txt .\nRUN python -m venv /opt/venv && /opt/venv/bin/pip install -r requirements.txt\n\nFROM python:3.13-slim\nWORKDIR /srv\nCOPY --from=builder /opt/venv /opt/venv\nCOPY app.py model.py model.json ./\nUSER 10001:10001\nCMD [\"/opt/venv/bin/python\",\"-m\",\"uvicorn\",\"app:app\",\"--host\",\"0.0.0.0\",\"--port\",\"8000\"]"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Measure the final object"
        },
        {
          "p": "Inspect the image history and actual transfer size. In the supplied wheel-based example a COPY of wheels still contributes bytes to an earlier layer even if a later RUN deletes them. A BuildKit mount from a builder stage can avoid persisting wheel archives. Compare startup and vulnerability scans as well as size."
        },
        {
          "iq": [
            {
              "q": "Why can a Python import pass in the builder and fail in the final image?",
              "a": "A native shared library might exist only in the builder. Test the final stage itself and supply required runtime libraries explicitly."
            },
            {
              "q": "Why add .git, .env, __pycache__ and local model caches to .dockerignore?",
              "a": "Without .dockerignore, docker build sends the entire context—leaking secrets or gigabytes of caches into image layers and busting Docker layer caching on every git commit."
            },
            {
              "q": "Why run container processes as a non-root USER (e.g. 10001:10001) and handle SIGTERM cleanly?",
              "a": "Non-root limits container-escape blast radius if a dependency is compromised, while exec-form CMD/ENTRYPOINT ensures Kubernetes SIGTERM reaches uvicorn directly instead of being swallowed by a shell."
            }
          ]
        },
        {
          "task": "Can a venv created on a Windows laptop be copied into a Linux production image reliably?",
          "solution": "No. Paths, executables and native wheels differ. Build in a compatible stage targeting the deployment platform."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://docs.docker.com/build/building/multi-stage/\">docs.docker.com ↗</a>"
        }
      ],
      "tags": [
        "multi-stage build",
        "wheels",
        "runtime dependencies"
      ],
      "mins": 8,
      "check": [
        "Which instruction retrieves files from another stage?",
        "COPY --from=builder",
        "EXPOSE",
        "A named stage supplies a build-time source filesystem.",
        1
      ],
      "quiz": [
        "Multi-stage Builds",
        [
          "A build cache reuses unchanged build steps. An early changed input can invalidate expensive later steps.",
          "A container registry stores and distributes tagged images and content-addressed versions.",
          "A multi-stage build copies selected outputs from a build environment into a separate runtime image."
        ],
        2
      ],
      "workshop": {
        "block": 7,
        "line": 1,
        "guide": {}
      }
    },
    {
      "title": "Push to Docker Hub",
      "definition": "A container registry stores and distributes tagged images and content-addressed versions.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Publish an identifiable release"
        },
        {
          "p": "A registry stores images, a repository groups related releases, a tag is a human-readable reference and a digest identifies specific content. The same tag may be reassigned unless the registry enforces immutability. A team must be able to name the exact artifact behind yesterday’s predictions."
        },
        {
          "flow": [
            [
              "Build",
              "Local image"
            ],
            [
              "Tag",
              "Account and release"
            ],
            [
              "Push",
              "Registry stores layers"
            ],
            [
              "Record",
              "Repository digest"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Trace the container"
        },
        {
          "p": "Create a repository in your own Docker Hub namespace with the intended visibility. Before uploading, review the image history, context, dataset permissions and model distribution rights. The commands below publish externally when you run them with a real account. Use a credential helper or interactive login. Skip publication for the local book exercises."
        },
        {
          "lang": "powershell",
          "label": "Optional external publication · use only your own approved repository",
          "code": "# Inspect local image layers and tag for your Docker Hub repository\n$account = \"YOUR_DOCKER_HUB_ACCOUNT\"\n$release = \"$account/queuewise:qw-1\"\n# Inspect image layer history before tagging for registry push\ndocker image history queuewise:local\ndocker tag queuewise:local $release\n# Authenticate, push image tag, and inspect immutable RepoDigests\ndocker login\ndocker push $release\ndocker image inspect $release --format '{{json .RepoDigests}}'"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Deploy what passed the tests"
        },
        {
          "p": "Record the digest reported for the pushed image, its architecture, the code revision, model version and evaluation report. In a deployment manifest reference the repository with @sha256 followed by the actual digest value in the standard name@sha256:hex form. Retain the previous tested digest for rollback. A tag by itself is weak audit evidence."
        },
        {
          "iq": [
            {
              "q": "Does tagging perform a rebuild?",
              "a": "No. A tag adds another reference to an existing local image. Push transfers required content and publishes the reference."
            }
          ]
        },
        {
          "task": "The local image is tagged v1 twice with different builds. What should you put in an incident report?",
          "solution": "Include the digest actually pulled by the running instance and the model artifact ID. The latest tag lookup might now show different content."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://docs.docker.com/reference/cli/docker/image/push/\">docs.docker.com ↗</a>"
        }
      ],
      "tags": [
        "registry",
        "tag",
        "digest"
      ],
      "mins": 7,
      "check": [
        "Which identifier should a rollback use for reproducibility?",
        "A recorded immutable digest",
        "The moving latest tag",
        "A mutable tag can point to another release by the time an incident occurs.",
        0
      ],
      "quiz": [
        "Push to Docker Hub",
        [
          "A volume stores data separately from a container’s temporary writable layer.",
          "Compose describes multiple related services, networks and volumes in one configuration.",
          "A container registry stores and distributes tagged images and content-addressed versions."
        ],
        2
      ],
      "workshop": {
        "block": 7,
        "line": 2,
        "guide": {}
      }
    },
    {
      "title": "Compare two build-cache strategies",
      "definition": "A build cache reuses unchanged build steps. An early changed input can invalidate expensive later steps.",
      "blocks": [
        {
          "p": "A team waits for dependency installation on every source edit. Model a linear build as steps with input dependencies and durations. Use the same edit and durations for two layouts to isolate the cost of copying source too early."
        },
        {
          "flow": [
            [
              "Edit",
              "Change app.py"
            ],
            [
              "Layout A",
              "Copy all files first"
            ],
            [
              "Layout B",
              "Install before source"
            ],
            [
              "Compare",
              "84 s versus 3 s"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "In layout A the initial copy is invalidated. Its downstream package installation and packaging steps are repeated. In B the requirements and install steps can be reused. Only the source copy and final packaging step repeat. The timings are invented to teach the dependency structure."
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "docker"
        },
        {
          "lang": "python",
          "label": "lab_docker.py",
          "code": "# Simulate Docker layer cache invalidation across ordered build steps\ndef rebuild(plan,changed):\n    invalid = False\n    total = 0\n    # Invalidate current and downstream layers once any input changes\n    for inputs,cost in plan:\n        invalid = invalid or bool(inputs & changed)\n        # Accumulate rebuild cost for every step after cache invalidation\n        if invalid:\n            total += cost\n    return total\n# Compare naive COPY . (plan a) vs dependency-first layering (plan b)\na = [({\"app\",\"requirements\"},2),(set(),80),(set(),2)]\nb = [({\"requirements\"},1),(set(),80),({\"app\"},1),(set(),2)]\n# Print rebuild cost comparison when app vs requirements changes\nfor change in [{\"app\"},{\"requirements\"}]:\n    print(next(iter(change)),rebuild(a,change),rebuild(b,change))\nassert rebuild(b,{\"app\"})==3",
          "out": "app 84 3\nrequirements 84 84"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "This simulator assumes one linear stage, cached unaffected inputs and no parallel work. Real builders can use multiple stages, cache mounts and remote caches. The next experiment is to run the companion build twice with plain build progress, edit one source comment and record which layers say CACHED. Compare with a changed requirements file."
        },
        {
          "task": "Suppose requirements.txt changes. Does layout B still avoid installing packages?",
          "solution": "No. The requirements copy itself changes. The dependency install and all following steps in this model must run. Cache efficiency depends on which inputs actually change."
        },
        {
          "bridge": "docker:2",
          "name": "Writing a Dockerfile"
        }
      ],
      "tags": [
        "Chapter lab",
        "Dockerfile",
        "cache invalidation",
        "build order"
      ],
      "mins": 14,
      "check": [
        "Which inputs should normally precede dependency installation?",
        "Only dependency descriptors and required build inputs",
        "The entire source tree including every notebook",
        "Frequently changing unrelated files reduce the benefit of a stable dependency layer.",
        1
      ],
      "quiz": [
        "Compare two build-cache strategies",
        [
          "Containerization isolates a process and gives it a packaged filesystem while sharing the host kernel.",
          "A build cache reuses unchanged build steps. An early changed input can invalidate expensive later steps.",
          "A multi-stage build copies selected outputs from a build environment into a separate runtime image."
        ],
        1
      ],
      "transfer": [
        "Three deployed images share a 600 MB base layer and each adds a unique 40 MB layer. How many MB of unique layer bytes on one host?",
        "A shared digest is stored once.",
        720.0,
        "600 + 3 × 40 = 720. Rebuilding the base with a different digest changes the calculation. Inspect layer history before optimizing."
      ],
      "workshop": {
        "block": 6,
        "line": 2,
        "guide": {
          "12": "Evaluate [({'app', 'requirements'}, 2), (set(), 80), (set(), 2)] before assigning a. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "13": "Evaluate [({'requirements'}, 1), (set(), 80), ({'app'}, 1), (set(), 2)] before assigning b. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "15": "Bind change to each item of [{'app'}, {'requirements'}]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "17": "The invariant is rebuild(b, {'app'}) == 3. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "2": "Evaluate False before assigning invalid. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "3": "Evaluate 0 before assigning total. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "5": "Bind (inputs, cost) to each item of plan. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "10": "Return total to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "16": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "6": "Evaluate invalid or bool(inputs & changed) before assigning invalid. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "8": "Enter this branch only if invalid is truthy. Find inputs on both sides. For a numeric comparison, check equality at the boundary.",
          "9": "Update total using cost. Compare before and after. Mutable objects may also change through another reference."
        }
      }
    }
  ]
});
