registerChapter({
  "id": "k8s",
  "icon": "☸️",
  "level": "L6",
  "name": "Kubernetes",
  "desc": "Trace a request from a Service to a ready Pod and diagnose rollouts, scaling and scheduling.",
  "intro": [
    "Kubernetes continually compares the declared state with what is running. If three copies are desired and one stops, controllers try to restore the count. Readiness separately determines which copies can serve users.",
    "Set a hypothetical desired count of three, then mark one copy unready. Count ready instances and available rollout capacity.",
    "desired replicas → scheduled pods → ready endpoints → traffic"
  ],
  "lessons": [
    {
      "title": "Why Kubernetes?",
      "definition": "Kubernetes orchestrates container workloads across machines using declared resources and controllers.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Decide whether you need orchestration"
        },
        {
          "p": "A single container works until a host disappears, a release goes wrong or a queue grows faster than one process can drain it. Kubernetes coordinates workloads across nodes. You submit a desired state, and controllers continuously compare it with observed state. The gap drives actions such as creating a replacement Pod."
        },
        {
          "flow": [
            [
              "Declare",
              "2 replicas"
            ],
            [
              "Observe",
              "1 available"
            ],
            [
              "Reconcile",
              "Create a replacement"
            ],
            [
              "Ready",
              "2 serving again"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Follow the cluster"
        },
        {
          "p": "For an optional local exercise, install Docker, kind and kubectl and start the engine. The commands create a named local cluster, load the image and apply the companion manifest to that explicit context. The cluster shares your computer’s resources. A Deployment creates the replicas and a Service gives them a stable internal address. Confirm that both replicas become ready."
        },
        {
          "lang": "powershell",
          "label": "Optional local cluster with kind, Docker and kubectl installed",
          "code": "# Create local kind cluster, build image, and load it into nodes\nkind create cluster --name qw-lab\ndocker build -t queuewise:local .\nkind load docker-image queuewise:local --name qw-lab\n# Apply manifests and wait for Deployment rollout completion\nkubectl --context kind-qw-lab apply -f k8s/local.yaml\nkubectl --context kind-qw-lab rollout status deployment/queuewise"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Choose the smallest adequate platform"
        },
        {
          "p": "A low-traffic demo can be cheaper to operate on a managed container service. Kubernetes becomes more useful when several services share infrastructure and need scheduling, rollouts, resource controls and a common operations model. A single-node exercise cannot demonstrate resilience to losing an entire host. Delete only your own disposable cluster after all exercises with kind delete cluster --name qw-lab."
        },
        {
          "iq": [
            {
              "q": "Why does the manifest use IfNotPresent for queuewise:local?",
              "a": "The image is loaded into local nodes by kind. A cloud cluster instead needs access to a real registry and should use a versioned release reference."
            }
          ]
        },
        {
          "task": "A new model uses the same local tag but Pods still serve the old version. How should you release it?",
          "solution": "Build a distinct tag, load it into the cluster and update the Pod template to that tag. Existing cached images and unchanged templates explain the stale release."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://kubernetes.io/docs/concepts/overview/\">kubernetes.io ↗</a>"
        }
      ],
      "tags": [
        "orchestration",
        "desired state",
        "local cluster"
      ],
      "mins": 8,
      "check": [
        "Which component expresses a desired replica count?",
        "Deployment",
        "Container image",
        "The workload specification declares how many copies should exist.",
        0
      ],
      "quiz": [
        "Why Kubernetes?",
        [
          "A Service gives changing backends a stable endpoint. Ingress defines HTTP routing for a compatible controller.",
          "Kubernetes orchestrates container workloads across machines using declared resources and controllers.",
          "A Pod is a scheduling unit containing one or more containers sharing networking and selected storage."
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
      "title": "Cluster Architecture",
      "definition": "A cluster combines a control plane that coordinates desired state with workers that run workloads.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Trace an apply through the cluster"
        },
        {
          "p": "A cluster combines a control plane with worker nodes. kubectl sends requests to the API server. After identity, authorization and admission checks, accepted desired state is stored through the API server in the cluster’s backing store, commonly etcd. Controllers observe resources and propose updates through the same API."
        },
        {
          "flow": [
            [
              "API server",
              "Accept desired state"
            ],
            [
              "Controllers",
              "Create Pod objects"
            ],
            [
              "Scheduler",
              "Choose nodes"
            ],
            [
              "Kubelet",
              "Start containers"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Follow the cluster"
        },
        {
          "p": "A Deployment controller manages ReplicaSets. A ReplicaSet controller ensures the intended Pod count. The scheduler finds a feasible node using resource requests and placement constraints. The node’s kubelet works with a container runtime to pull images and start containers. Networking and Service implementations deliver traffic to eligible endpoints."
        },
        {
          "lang": "powershell",
          "label": "Read the local control plane’s view",
          "code": "# Inspect cluster nodes, workload hierarchy, and chronological events\nkubectl --context kind-qw-lab get nodes -o wide\nkubectl --context kind-qw-lab get deployments,replicasets,pods -o wide\nkubectl --context kind-qw-lab get events --sort-by=.metadata.creationTimestamp"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Read symptoms by responsibility"
        },
        {
          "p": "A Pending Pod with a FailedScheduling event deserves a look at capacity, node labels and constraints. An assigned Pod with ImagePullBackOff points toward the image name, platform or registry access. A Running Pod that is not Ready has already crossed both stages. Inspect readiness and application dependencies next."
        },
        {
          "iq": [
            {
              "q": "Does the scheduler start the container process?",
              "a": "It assigns a Pod to a node. The kubelet on that node works with the runtime to realize the assigned specification."
            }
          ]
        },
        {
          "task": "A GPU workload is Pending while CPU usage looks low. What evidence matters?",
          "solution": "Inspect the Pod’s requested resources, node allocatable GPU resources, device support and placement events. Low CPU usage cannot satisfy a missing GPU request."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://kubernetes.io/docs/concepts/architecture/\">kubernetes.io ↗</a>"
        }
      ],
      "tags": [
        "control plane",
        "scheduler",
        "kubelet"
      ],
      "mins": 7,
      "check": [
        "Where should a user submit a resource change?",
        "Through the API server",
        "By editing the cluster backing store manually",
        "The API enforces authorization, validation and the supported resource contract.",
        1
      ],
      "quiz": [
        "Cluster Architecture",
        [
          "A Service gives changing backends a stable endpoint. Ingress defines HTTP routing for a compatible controller.",
          "A Helm chart packages templates and values for installing related Kubernetes resources.",
          "A cluster combines a control plane that coordinates desired state with workers that run workloads."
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
      "title": "Pods",
      "definition": "A Pod is a scheduling unit containing one or more containers sharing networking and selected storage.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Distinguish a running process from a usable model"
        },
        {
          "p": "A Pod is a scheduled unit containing one or more closely cooperating containers. Containers in the same Pod share a network namespace, so they can use localhost and must avoid port collisions. They share files only through explicitly mounted storage. A replacement Pod has a new identity and may land on a different node."
        },
        {
          "flow": [
            [
              "Start",
              "Load weights"
            ],
            [
              "Startup probe",
              "Allow initialization"
            ],
            [
              "Readiness",
              "Accept requests"
            ],
            [
              "Liveness",
              "Restart if stuck"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Follow the cluster"
        },
        {
          "p": "QueueWise exposes /health for process responsiveness and /ready for a loaded model. A failing readiness probe normally takes a Pod out of the ready endpoints for regular Service traffic. It does not by itself restart the process. Repeated liveness failures can trigger restarts. A configured startup probe postpones the other probes until startup succeeds."
        },
        {
          "lang": "yaml",
          "label": "Container fragment · add a startup probe for a slow model",
          "code": "# Allow up to 120s (24 * 5s) for slow model startup before liveness checks\nstartupProbe:\n  httpGet:\n    path: /ready\n    # Probe named HTTP port every 5s up to 24 failures during startup\n    port: http\n  periodSeconds: 5\n  failureThreshold: 24\n# Gate Service traffic on /ready and restart pods failing /health\nreadinessProbe:\n  httpGet: {path: /ready, port: http}\n  periodSeconds: 5\n# Restart container if /health stops responding every 10s\nlivenessProbe:\n  httpGet: {path: /health, port: http}\n  periodSeconds: 10"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Avoid restart loops"
        },
        {
          "p": "With a five-second period and a failure threshold of 24, allow roughly two minutes for startup attempts. Choose values from measured cold starts and include timeouts. A temporary shared database outage should rarely make every replica fail liveness. Restarting healthy processes cannot repair a shared dependency and can amplify the outage."
        },
        {
          "iq": [
            {
              "q": "Why use a separate readiness endpoint if model loading happens during startup?",
              "a": "A loaded service can later lose the ability to accept work, for example during a controlled drain. Readiness can remove it from routing without forcing a restart."
            }
          ]
        },
        {
          "task": "A model needs 90 seconds to initialize. The liveness probe kills it after 30 seconds. What change addresses the actual failure?",
          "solution": "Add an adequate startup window based on cold-start measurements. Keep the later liveness check tuned for running processes."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://kubernetes.io/docs/concepts/workloads/pods/\">kubernetes.io ↗</a>"
        }
      ],
      "tags": [
        "Pod lifecycle",
        "readiness",
        "liveness"
      ],
      "mins": 8,
      "check": [
        "Which probe should fail during a temporary inability to serve new predictions?",
        "Readiness",
        "Liveness in every case",
        "Traffic eligibility and the need to restart are different decisions.",
        1
      ],
      "quiz": [
        "Pods",
        [
          "ConfigMaps carry configuration and Secrets hold sensitive values requiring additional access and storage controls.",
          "Kubernetes orchestrates container workloads across machines using declared resources and controllers.",
          "A Pod is a scheduling unit containing one or more containers sharing networking and selected storage."
        ],
        2
      ],
      "workshop": {
        "block": 7,
        "line": 3,
        "guide": {}
      }
    },
    {
      "title": "Deployments & ReplicaSets",
      "definition": "A Deployment manages revisions. A ReplicaSet maintains the requested number of matching pods.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Reason about old and new revisions"
        },
        {
          "p": "A Deployment describes a Pod template and the number of replicas. Changing the image in the template creates a new revision, usually managed by a new ReplicaSet. The controller gradually grows the new set while shrinking the old one. Scaling an unchanged template need not create a new software revision."
        },
        {
          "flow": [
            [
              "Current",
              "2 old Pods"
            ],
            [
              "Surge",
              "Add 1 new"
            ],
            [
              "Readiness",
              "Wait for success"
            ],
            [
              "Replace",
              "Retire old copies"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Follow the cluster"
        },
        {
          "p": "With two replicas, maxUnavailable zero and maxSurge one, the rollout aims to retain two available replicas and may create a third while updating. If each model requests 2 GiB, plan for at least 6 GiB of scheduled model requests during overlap. Terminating Pods and other workloads may require more. A cluster sized for exactly two copies can stall."
        },
        {
          "lang": "yaml",
          "label": "Deployment spec fragment · illustrative rolling policy",
          "code": "# Maintain full capacity during rolling updates (zero unavailable pods)\nreplicas: 2\nstrategy:\n  # Replace pods incrementally without dropping available capacity\n  type: RollingUpdate\n  rollingUpdate:\n    # Surge one extra pod at a time and require 5s readiness stability\n    maxSurge: 1\n    maxUnavailable: 0\nminReadySeconds: 5\n# Mark rollout failed if no progress occurs within 5 minutes\nprogressDeadlineSeconds: 300"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Rollback is a compatibility problem"
        },
        {
          "p": "Inspect rollout status and revision history. If the new version fails, pause further promotion and return to a known compatible template. A Deployment rollback does not undo schema migrations, mutations to external data or changes behind a mutable model URL. Version the preprocessing and artifact references with the release."
        },
        {
          "iq": [
            {
              "q": "Can the rollout complete when the new model cannot pass readiness?",
              "a": "It can stall and report failure to progress. Kubernetes does not automatically decide which business metric warrants a rollback. The operator or automation must act."
            }
          ]
        },
        {
          "task": "What changes if temporary capacity is impossible and you permit one unavailable replica?",
          "solution": "The controller can retire an old replica first, freeing resources. During overlap the remaining instance must handle traffic alone. Validate that reduced capacity under load."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://kubernetes.io/docs/concepts/workloads/controllers/deployment/\">kubernetes.io ↗</a>"
        }
      ],
      "tags": [
        "ReplicaSet",
        "rolling update",
        "rollback"
      ],
      "mins": 8,
      "check": [
        "Which operation typically creates a new Deployment revision?",
        "Changing the Pod template image",
        "Reading the logs",
        "A template change triggers a new rollout.",
        1
      ],
      "quiz": [
        "Deployments & ReplicaSets",
        [
          "A Service gives changing backends a stable endpoint. Ingress defines HTTP routing for a compatible controller.",
          "ConfigMaps carry configuration and Secrets hold sensitive values requiring additional access and storage controls.",
          "A Deployment manages revisions. A ReplicaSet maintains the requested number of matching pods."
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
      "title": "Services & Ingress",
      "definition": "A Service gives changing backends a stable endpoint. Ingress defines HTTP routing for a compatible controller.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Follow traffic through selectors and ports"
        },
        {
          "p": "Pod IPs are replaceable. A Service provides a stable name and commonly a virtual address. Its selector identifies eligible Pods by labels. The companion selects app=queuewise and exposes Service port 80. Its targetPort is the name http, which resolves to the container’s declared port 8000."
        },
        {
          "flow": [
            [
              "Client",
              "Service port 80"
            ],
            [
              "Selector",
              "app=queuewise"
            ],
            [
              "Endpoints",
              "Ready Pod addresses"
            ],
            [
              "Process",
              "Port 8000"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Follow the cluster"
        },
        {
          "p": "Run the commands and request http://127.0.0.1:8080/ready from a second terminal. Port forwarding to a Service selects a backing Pod and tunnels to it. This is useful for diagnosis but does not prove the normal cluster data path or external load balancer works. Inspect EndpointSlices to see endpoint addresses and readiness conditions."
        },
        {
          "lang": "powershell",
          "label": "Inspect and forward the local Service · keep this terminal open",
          "code": "# Inspect pod labels, Service configuration, and EndpointSlices\nkubectl --context kind-qw-lab get pods --show-labels\nkubectl --context kind-qw-lab describe service queuewise\nkubectl --context kind-qw-lab get endpointslices -l kubernetes.io/service-name=queuewise\n# Forward localhost:8080 to Service port 80 while terminal stays open\nkubectl --context kind-qw-lab port-forward service/queuewise 8080:80"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Expose only the necessary boundary"
        },
        {
          "p": "A typical HTTP setup places an Ingress controller in front of internal Services. An Ingress resource declares host and path routing. It requires a compatible controller to implement it. Gateway API is another option when supported. Configure TLS and access policy deliberately. A ClusterIP Service alone does not provide a public website."
        },
        {
          "iq": [
            {
              "q": "Pods are ready but the Service has no matching endpoints. What do you inspect?",
              "a": "Compare the Service selector with actual Pod labels and namespace. Then verify the target port name and readiness conditions."
            }
          ]
        },
        {
          "task": "The API serves /v1/predict internally but an external /api/v1/predict returns 404. What might differ?",
          "solution": "Inspect whether the ingress layer forwards the /api prefix unchanged or rewrites it. Compare the path seen in application access logs."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://kubernetes.io/docs/concepts/services-networking/ingress/\">kubernetes.io ↗</a>"
        }
      ],
      "tags": [
        "Service",
        "EndpointSlice",
        "Ingress"
      ],
      "mins": 8,
      "check": [
        "What does targetPort identify?",
        "The destination port on selected Pods",
        "The laptop’s browser port",
        "Port forwarding, Service ports and Pod destination ports are separate mappings.",
        0
      ],
      "quiz": [
        "Services & Ingress",
        [
          "A Deployment manages revisions. A ReplicaSet maintains the requested number of matching pods.",
          "A Horizontal Pod Autoscaler adjusts replica counts using configured metrics and targets.",
          "A Service gives changing backends a stable endpoint. Ingress defines HTTP routing for a compatible controller."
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
      "title": "ConfigMaps & Secrets",
      "definition": "ConfigMaps carry configuration and Secrets hold sensitive values requiring additional access and storage controls.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Supply settings without rebuilding the image"
        },
        {
          "p": "The same image may need different logging settings in a lab and a staging environment. A ConfigMap stores non-sensitive configuration. A Secret represents sensitive data. Base64 encoding is reversible representation and offers no confidentiality. Keep secret material out of Git and images, restrict access and arrange encryption at rest and rotation with your platform operator."
        },
        {
          "flow": [
            [
              "Configuration",
              "Versioned settings"
            ],
            [
              "Pod template",
              "Reference name"
            ],
            [
              "Process",
              "Read and validate"
            ],
            [
              "Audit",
              "Record revision"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Follow the cluster"
        },
        {
          "p": "Create the ConfigMap separately. In the Pod template add an env entry with name LOG_LEVEL and valueFrom.configMapKeyRef referencing queue-settings-v1 and key log_level. Your process must actually read that variable. A changed environment value is visible to newly started containers. Existing processes keep their old environment. A normal projected volume can update later, but application code still needs to reload it."
        },
        {
          "lang": "yaml",
          "label": "Non-sensitive example · separate object, no credentials",
          "code": "# Store non-sensitive runtime configuration in a versioned ConfigMap\napiVersion: v1\nkind: ConfigMap\n# Name the ConfigMap with an explicit immutable version suffix\nmetadata:\n  name: queue-settings-v1\n# Define plain key-value settings mounted or injected into pods\ndata:\n  log_level: \"INFO\"\n  environment: \"lab\""
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Keep model policy reproducible"
        },
        {
          "p": "Changing a cutoff independently of the model alters the review queue. Keep the policy revision in request traces and validate bounds before accepting work. For secrets, prefer narrowly scoped workload identity where supported. Grant only the required workload access and avoid printing environment dumps."
        },
        {
          "iq": [
            {
              "q": "Why use a versioned ConfigMap name?",
              "a": "Updating the reference in a Pod template ties the change to a rollout. Retaining the prior object makes the intended configuration recoverable."
            }
          ]
        },
        {
          "task": "You change the ConfigMap and see no difference in QueueWise logging. What are the missing steps?",
          "solution": "The supplied app does not read LOG_LEVEL. Add code or configure Uvicorn to consume a supported setting, wire it into the template and restart the relevant workload for environment-based changes."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://kubernetes.io/docs/concepts/security/secrets-good-practices/\">kubernetes.io ↗</a>"
        }
      ],
      "tags": [
        "configuration",
        "Secrets",
        "RBAC"
      ],
      "mins": 8,
      "check": [
        "Can a Base64-encoded access key safely be committed as public documentation?",
        "No",
        "Yes",
        "Anyone who can read the string can recover its bytes. Use a placeholder in public examples.",
        1
      ],
      "quiz": [
        "ConfigMaps & Secrets",
        [
          "ConfigMaps carry configuration and Secrets hold sensitive values requiring additional access and storage controls.",
          "A Horizontal Pod Autoscaler adjusts replica counts using configured metrics and targets.",
          "A Helm chart packages templates and values for installing related Kubernetes resources."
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
      "title": "Autoscaling — HPA",
      "definition": "A Horizontal Pod Autoscaler adjusts replica counts using configured metrics and targets.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Estimate replicas from observed load"
        },
        {
          "p": "The Horizontal Pod Autoscaler changes a workload’s desired replica count based on measured demand. For CPU utilization, the denominator is the CPU request. QueueWise requests 100 millicores per container. An average of 90 millicores is 90% utilization relative to that request, even if a node has idle cores."
        },
        {
          "flow": [
            [
              "Current",
              "2 replicas"
            ],
            [
              "Observed",
              "90% of request"
            ],
            [
              "Target",
              "60%"
            ],
            [
              "Estimate",
              "ceil(2 × 90/60) = 3"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Follow the cluster"
        },
        {
          "p": "A simplified recommendation is ceil(current replicas × observed metric / target metric). Minimum and maximum replicas, tolerance, missing samples, readiness and stabilization can change the actual action. Resource metrics require an appropriate metrics pipeline. A basic kind cluster may lack one. Check kubectl top pods before assuming the HPA is functioning."
        },
        {
          "lang": "yaml",
          "label": "Optional HPA resource · needs metrics support in the cluster",
          "code": "# Configure HorizontalPodAutoscaler targeting the queuewise Deployment\napiVersion: autoscaling/v2\nkind: HorizontalPodAutoscaler\n# Name the HPA resource after the target service\nmetadata:\n  name: queuewise\nspec:\n  # Point autoscaler at the queuewise Deployment in apps/v1\n  scaleTargetRef:\n    apiVersion: apps/v1\n    # Reference the Deployment object to scale\n    kind: Deployment\n    name: queuewise\n  # Scale between 2 and 5 replicas around 60% average CPU utilization\n  minReplicas: 2\n  maxReplicas: 5\n  # Target 60% average CPU utilization across scaled pods\n  metrics:\n    - type: Resource\n      resource:\n        # Scale pods based on average CPU utilization\n        name: cpu\n        target: {type: Utilization, averageUtilization: 60}"
        },
        {
          "sim": "qwhpa"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Choose a signal that reflects saturation"
        },
        {
          "p": "A GPU-backed model may be overloaded while host CPU stays low. Queue depth per ready replica, queue delay or inference concurrency may be more useful if a suitable metrics adapter is available. A Pod count increase also needs schedulable capacity and time to download weights. Keep enough warm capacity for expected bursts."
        },
        {
          "iq": [
            {
              "q": "Can an HPA create a GPU node?",
              "a": "It changes the replica target. A separate node provisioner or capacity management system must make suitable nodes available."
            }
          ]
        },
        {
          "task": "Four replicas average 75% against a 50% target. What is the simple recommendation with a maximum of five?",
          "solution": "The raw recommendation is six. The configured maximum caps it at five. Watch queue delay if demand exceeds that ceiling."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/\">kubernetes.io ↗</a>"
        }
      ],
      "tags": [
        "autoscaling",
        "resource requests",
        "HPA"
      ],
      "mins": 8,
      "check": [
        "What can make the CPU utilization calculation unavailable?",
        "Missing CPU requests",
        "A descriptive Service name",
        "Utilization relative to a request needs that denominator.",
        1
      ],
      "quiz": [
        "Autoscaling — HPA",
        [
          "A Pod is a scheduling unit containing one or more containers sharing networking and selected storage.",
          "ConfigMaps carry configuration and Secrets hold sensitive values requiring additional access and storage controls.",
          "A Horizontal Pod Autoscaler adjusts replica counts using configured metrics and targets."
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
      "title": "kubectl Essentials",
      "definition": "kubectl is a command-line client for inspecting and managing Kubernetes resources.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Debug from observed state"
        },
        {
          "p": "When a prediction endpoint stops responding, first identify the cluster and namespace. A command aimed at the wrong environment can give beautifully detailed but irrelevant evidence. Start with a workload summary, then choose a specific failing Pod for inspection. Capture the image, readiness, restart count and recent events."
        },
        {
          "flow": [
            [
              "Inventory",
              "Which Pods fail?"
            ],
            [
              "Describe",
              "Scheduling and events"
            ],
            [
              "Logs",
              "Current or previous"
            ],
            [
              "Compare",
              "Revision and endpoints"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Follow the cluster"
        },
        {
          "p": "Pending with insufficient memory points to scheduling. ImagePullBackOff suggests image retrieval trouble. CrashLoopBackOff describes repeated restarts and increasing delays, not the underlying exception. The previous container logs can reveal a missing artifact or startup exception. A termination reason of OOMKilled warrants investigation of peak memory, limits and model duplication."
        },
        {
          "lang": "powershell",
          "label": "Read-only checks in the named local context",
          "code": "# Target the kind context and list pods matching app=queuewise\n$ctx = \"kind-qw-lab\"\nkubectl --context $ctx get pods -l app=queuewise -o wide\n# Grab first pod name, inspect events, and tail recent container logs\n$pod = kubectl --context $ctx get pods -l app=queuewise -o jsonpath='{.items[0].metadata.name}'\nkubectl --context $ctx describe pod $pod\nkubectl --context $ctx logs $pod -c api --tail=50\n# Only after a restart, on the affected Pod:\n# Check prior crashed container logs and Deployment rollout history\nkubectl --context $ctx logs $pod -c api --previous\nkubectl --context $ctx rollout history deployment/queuewise"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Build a useful timeline"
        },
        {
          "p": "Compare the first failures with rollout history and configuration changes. Check a known-good replica and a failing one against the same small input. Avoid dumping private requests into a report. State the observed symptom, the evidence, the mitigation and how recovery will be verified. A restart can erase useful evidence."
        },
        {
          "iq": [
            {
              "q": "When can logs --previous fail to return anything useful?",
              "a": "A container that never started has no previous instance logs. A replaced Pod has a different identity. Check events and centralized logs where available."
            }
          ]
        },
        {
          "task": "All Pods answer readiness but client requests time out. What comes next?",
          "solution": "Inspect Service endpoints, port mappings, proxy deadlines and queue time under representative load. Readiness probes can be much cheaper than predictions."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://kubernetes.io/docs/reference/kubectl/quick-reference/\">kubernetes.io ↗</a>"
        }
      ],
      "tags": [
        "kubectl",
        "events",
        "CrashLoopBackOff"
      ],
      "mins": 8,
      "check": [
        "Which command helps identify an unschedulable Pod’s reason?",
        "kubectl describe pod",
        "kubectl version alone",
        "The Pod events include scheduling and admission evidence.",
        0
      ],
      "quiz": [
        "kubectl Essentials",
        [
          "A Helm chart packages templates and values for installing related Kubernetes resources.",
          "kubectl is a command-line client for inspecting and managing Kubernetes resources.",
          "A rollout stalls when readiness and availability constraints prevent further progress."
        ],
        1
      ],
      "workshop": {
        "block": 7,
        "line": 1,
        "guide": {}
      }
    },
    {
      "title": "Helm Charts",
      "definition": "A Helm chart packages templates and values for installing related Kubernetes resources.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Render a chart before touching a cluster"
        },
        {
          "p": "A Helm chart packages Kubernetes templates with configurable values. A release is an installed instance of a chart. Use templates for differences you actually need across environments. Start with this tiny ConfigMap to learn the rendering loop before parameterizing a Deployment."
        },
        {
          "flow": [
            [
              "Chart.yaml",
              "Package identity"
            ],
            [
              "values.yaml",
              "Defaults"
            ],
            [
              "Template",
              "Insert values"
            ],
            [
              "Manifest",
              "Review rendered YAML"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Follow the cluster"
        },
        {
          "p": "Create a folder named qw-chart with a templates subdirectory. Split the three excerpts into the named files. Run helm lint ./qw-chart and helm template demo ./qw-chart --set environment=staging. The rendered ConfigMap should be named demo-settings and contain the string staging. No workload needs to be created to inspect this result."
        },
        {
          "lang": "yaml",
          "label": "Three file excerpts · create each path separately",
          "code": "# qw-chart/Chart.yaml\n# Chart metadata declaring Helm v2 schema, name, and version\napiVersion: v2\nname: qw-chart\n# Separate multi-document YAML stream for values file\nversion: 0.1.0\n---\n# qw-chart/values.yaml\n# Default values consumed by Helm template rendering\nenvironment: lab\n---\n# qw-chart/templates/settings.yaml\n# Templated ConfigMap deriving name and data from release values\napiVersion: v1\nkind: ConfigMap\n# Name ConfigMap dynamically with the Helm release prefix\nmetadata:\n  name: {{ .Release.Name }}-settings\n# Inject quoted environment setting from Helm values\ndata:\n  environment: {{ .Values.environment | quote }}"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Make upgrades reviewable"
        },
        {
          "p": "Chart version tracks packaging changes. appVersion describes the packaged application and need not identify the exact image digest. Render both old and proposed values and compare selectors, resource limits, service ports and configuration references. Review rendered files privately if other templates include secrets. Test upgrades against a disposable namespace before wider use."
        },
        {
          "iq": [
            {
              "q": "Why apply quote to the environment value?",
              "a": "The ConfigMap data field stores strings. A value resembling a number or boolean should stay a string after YAML parsing."
            }
          ]
        },
        {
          "task": "Render two releases named blue and green. Which field should differ even with the same values?",
          "solution": "The release name is interpolated into metadata.name, so the two ConfigMaps are distinct. Shared hardcoded object names can cause collisions."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://helm.sh/docs/chart_template_guide/getting_started/\">helm.sh ↗</a>"
        }
      ],
      "tags": [
        "Helm",
        "templates",
        "release values"
      ],
      "mins": 7,
      "check": [
        "Which command shows generated resources without installing a release?",
        "helm template",
        "helm install without a dry run",
        "Rendering gives you manifests to inspect before applying them.",
        0
      ],
      "quiz": [
        "Helm Charts",
        [
          "A Helm chart packages templates and values for installing related Kubernetes resources.",
          "A cluster combines a control plane that coordinates desired state with workers that run workloads.",
          "kubectl is a command-line client for inspecting and managing Kubernetes resources."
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
      "title": "Predict a stalled rolling update",
      "definition": "A rollout stalls when readiness and availability constraints prevent further progress.",
      "blocks": [
        {
          "p": "A two-replica service needs 2 GiB per Pod. A node has 5 GiB allocatable after other workloads. The rollout cannot sacrifice an available replica and may temporarily add one. Show why a healthy existing deployment can still have no path to upgrade."
        },
        {
          "flow": [
            [
              "Existing",
              "2 × 2 GiB"
            ],
            [
              "Free",
              "1 GiB"
            ],
            [
              "Surge",
              "Needs 2 GiB"
            ],
            [
              "Result",
              "New Pod pending"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "The controller is permitted to request an extra Pod. The scheduler cannot place it with only 1 GiB free. A policy allowing zero unavailability prevents the controller from retiring an old available replica to make space. Adding at least one more GiB of genuinely schedulable capacity resolves this simplified case."
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "k8s"
        },
        {
          "lang": "python",
          "label": "lab_k8s.py",
          "code": "# Compute total cluster memory demand at each rolling-update step\ndef peaks(replicas,old,new):\n    # Sum old and new pod memory across each rolling replacement step\n    return [(replicas-i)*old+(i+1)*new for i in range(replicas)]\n# Compare memory peaks for 2->2 GiB vs 2->3 GiB container upgrades\nfor old,new in [(2,2),(2,3)]:\n    stages = peaks(2,old,new)\n    # Print per-step cluster memory requirements and peak GiB\n    print(\"Required GiB\",stages,\"peak\",max(stages))\n# Confirm 2 GiB surge stalls when nodes have only 1 GiB free each\nassert peaks(2,2,3)==[7,8]\nassert not any(free>=2 for free in [1,1])",
          "out": "Required GiB [6, 6] peak 6\nRequired GiB [7, 8] peak 8"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "Real placement is per node. Two nodes with 1 GiB free each cannot host a single Pod requesting 2 GiB. Check other constraints including CPU, labels, taints, topology and terminating Pods. Lowering a request to make the Pod schedulable without checking real working memory can cause a different failure."
        },
        {
          "task": "Suppose the new weights increase the Pod request to 3 GiB. What is the minimum capacity needed throughout a two-copy rollout with one surge?",
          "solution": "The first overlap needs 2 + 2 + 3 = 7 GiB. After one old copy retires the next overlap needs 2 + 3 + 3 = 8 GiB. Budget for the larger value, ignoring extra terminating Pods."
        },
        {
          "bridge": "k8s:3",
          "name": "Deployments & ReplicaSets"
        }
      ],
      "tags": [
        "Chapter lab",
        "rollout",
        "capacity planning",
        "scheduling"
      ],
      "mins": 14,
      "check": [
        "Why can the sum of free memory across nodes be misleading?",
        "A Pod must fit on one eligible node",
        "Every Pod is automatically sharded across nodes",
        "The scheduler places the entire Pod on a node.",
        1
      ],
      "quiz": [
        "Predict a stalled rolling update",
        [
          "A rollout stalls when readiness and availability constraints prevent further progress.",
          "A cluster combines a control plane that coordinates desired state with workers that run workloads.",
          "A Service gives changing backends a stable endpoint. Ingress defines HTTP routing for a compatible controller."
        ],
        0
      ],
      "transfer": [
        "A deployment has 8 desired replicas and maxSurge 25%. Ignoring terminating pods, how many pods can coexist?",
        "Round surge upward, then add desired replicas.",
        10.0,
        "8 + ceil(2) = 10. A cluster sized for exactly eight can stall with zero unavailable. Check scheduling events and readiness separately."
      ],
      "workshop": {
        "block": 6,
        "line": 3,
        "guide": {
          "5": "Bind (old, new) to each item of [(2, 2), (2, 3)]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "10": "The invariant is peaks(2, 2, 3) == [7, 8]. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "11": "The invariant is not any((free >= 2 for free in [1, 1])). Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "3": "Return [(replicas - i) * old + (i + 1) * new for i in range(replicas)] to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "6": "Evaluate the arguments to peaks and call it before binding stages. Check the returned type. A function that mutates in place may return None.",
          "8": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    }
  ]
});
