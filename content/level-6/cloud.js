registerChapter({
  "id": "cloud",
  "icon": "☁️",
  "level": "L6",
  "name": "Cloud Computing",
  "desc": "Plan compute, storage, access, operating costs and a managed model endpoint.",
  "intro": [
    "Cloud providers rent resources on demand. A running accelerator can cost money even when no request arrives. Separate time-based charges from usage-based ones.",
    "Price one hour at zero traffic and at full expected traffic. Include idle capacity and data transfer.",
    "cost per success = total operating cost / successful requests"
  ],
  "lessons": [
    {
      "title": "Cloud Concepts",
      "definition": "Cloud computing provides programmable access to resources such as compute, storage and networking.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Map a service to cloud resources"
        },
        {
          "p": "Cloud computing gives you programmable access to compute, storage and networking. A region is a geographical operating area. Availability zones are isolated locations within a region. Choosing a region affects latency, service availability, data location and cost. Choose the failure you need to survive before paying for more replicas."
        },
        {
          "flow": [
            [
              "User",
              "HTTPS request"
            ],
            [
              "Regional entry",
              "Load balancer"
            ],
            [
              "Compute",
              "Two service replicas"
            ],
            [
              "Storage",
              "Versioned artifact"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Plan the infrastructure"
        },
        {
          "p": "Infrastructure as a service gives you virtual machines and operating-system control. A managed serving platform takes over more runtime and provisioning tasks. A hosted API can take over the model as well. At each layer you still own some combination of data permissions, input handling, evaluation, cost and user experience. List responsibilities before choosing a provider."
        },
        {
          "lang": "text",
          "label": "Architecture sketch · one regional prediction service",
          "code": "Client → authenticated entry → replica A or replica B\nReplica startup → read approved model revision → readiness check\nRequest path → validate → score → return decision\nOperations → observe errors, latency, queue load and cost"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Plan for failure by dependency"
        },
        {
          "p": "Two replicas in one zone help with a single process failure. Distributing them can protect against a zone failure only if routing and required dependencies remain available too. A second region adds replication delay and operational complexity. Define recovery time and tolerable data loss, then test restoration from an actual backup."
        },
        {
          "iq": [
            {
              "q": "Why run inference close to the data?",
              "a": "Large transfers add time, cost and policy constraints. Moving computation near a permitted data location can avoid sending sensitive or bulky inputs across regions."
            }
          ]
        },
        {
          "task": "Two replicas use a single database with no recovery plan. Which failure remains uncovered?",
          "solution": "Losing that database can stop both replicas. Add a tested backup and recovery process or appropriate redundancy for the stateful dependency."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://docs.aws.amazon.com/whitepapers/latest/aws-overview/what-is-cloud-computing.html\">docs.aws.amazon.com ↗</a>"
        }
      ],
      "tags": [
        "regions",
        "availability zones",
        "shared responsibility"
      ],
      "mins": 8,
      "check": [
        "Does a managed endpoint transfer responsibility for model quality to the cloud provider?",
        "No",
        "Yes",
        "Infrastructure availability cannot establish whether the model makes good decisions on your users.",
        0
      ],
      "quiz": [
        "Cloud Concepts",
        [
          "Cloud computing provides programmable access to resources such as compute, storage and networking.",
          "EC2 provides virtual machines. S3 stores objects addressed by bucket and key.",
          "Cloud platforms offer related resource categories with distinct identity, networking and billing rules."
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
      "title": "AWS Core — EC2 & S3",
      "definition": "EC2 provides virtual machines. S3 stores objects addressed by bucket and key.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Separate a machine from an artifact store"
        },
        {
          "p": "Amazon EC2 supplies virtual machines called instances. Choose an operating-system image, instance type, network placement, storage and workload identity. Amazon S3 stores objects in buckets under keys. A key such as models/qw-1/model.json identifies an object path. Slashes in a key provide a useful naming convention, not ordinary local directory semantics."
        },
        {
          "flow": [
            [
              "Training",
              "Write model.json"
            ],
            [
              "S3",
              "Versioned object"
            ],
            [
              "EC2",
              "Fetch on startup"
            ],
            [
              "Service",
              "Verify then load"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Plan the infrastructure"
        },
        {
          "p": "Set up the AWS CLI using your approved account login. Replace the bucket placeholder below. Inspect the metadata before downloading into a new scratch folder. Verify the expected artifact identity against a trusted manifest and load it once. Use a role attached to the workload for access from EC2. Avoid storing long-lived keys in launch scripts."
        },
        {
          "lang": "powershell",
          "label": "Optional AWS CLI · reads only from your own authorized bucket",
          "code": "# Verify AWS caller identity and inspect candidate object metadata in S3\n$bucket = \"YOUR_AUTHORIZED_BUCKET\"\naws sts get-caller-identity\naws s3api head-object --bucket $bucket --key models/qw-1/model.json\n# Download the model artifact from the authorized S3 bucket\naws s3 cp \"s3://$bucket/models/qw-1/model.json\" ./candidate.json"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Give each storage type a job"
        },
        {
          "p": "Object storage suits immutable model artifacts, datasets and reports. Attached block storage presents a disk to a machine and can hold a local cache. An instance’s temporary storage can disappear during lifecycle changes. Recover by fetching the approved release again. Do not download from S3 on every prediction when an immutable local copy suffices."
        },
        {
          "iq": [
            {
              "q": "Why can a bucket key called latest.json cause inconsistent predictions?",
              "a": "Different replicas may fetch it at different times and receive different versions. Pin a version ID or immutable key and record it at startup."
            }
          ]
        },
        {
          "task": "An instance has compute capacity but receives AccessDenied on one object. What do you compare?",
          "solution": "Compare its actual role, action, exact bucket and key, relevant bucket policy and any encryption-key permissions. Do not grant account-wide access to diagnose a typo."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html\">docs.aws.amazon.com ↗</a>"
        }
      ],
      "tags": [
        "EC2",
        "S3",
        "instance role"
      ],
      "mins": 8,
      "check": [
        "Which component should perform the prediction computation?",
        "The serving process on compute",
        "An S3 object key",
        "An object store persists bytes. Compute executes the prediction code.",
        1
      ],
      "quiz": [
        "AWS Core — EC2 & S3",
        [
          "Identity and access management controls which principals can perform actions on resources.",
          "Cloud platforms offer related resource categories with distinct identity, networking and billing rules.",
          "EC2 provides virtual machines. S3 stores objects addressed by bucket and key."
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
      "title": "SageMaker Basics",
      "definition": "SageMaker offers managed infrastructure and tools for model development and deployment.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Understand the resources behind an endpoint"
        },
        {
          "p": "Amazon SageMaker AI separates the model definition, endpoint configuration and live endpoint. The model identifies a serving container, execution role and optionally external model artifacts. The configuration describes which model variants to host and how much capacity they need. The endpoint is the live invocation target. Creating capacity may incur ongoing charges."
        },
        {
          "flow": [
            [
              "Model",
              "Container and role"
            ],
            [
              "Configuration",
              "Variant and size"
            ],
            [
              "Endpoint",
              "Provision capacity"
            ],
            [
              "Runtime",
              "InvokeEndpoint"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Plan the infrastructure"
        },
        {
          "p": "A production variant has a name, a model reference and a capacity specification. Multiple variants can receive weighted traffic. A 9:1 weight ratio aims for about ten percent of invocations on the second variant over enough traffic. Small samples can deviate substantially. Track response version, error rate and latency by variant."
        },
        {
          "lang": "json",
          "label": "Illustrative endpoint configuration for a pre-existing model · no credentials",
          "code": "{\n  \"EndpointConfigName\": \"qw-config-1\",\n  \"ProductionVariants\": [{\n    \"VariantName\": \"baseline\",\n    \"ModelName\": \"qw-model-1\",\n    \"InitialInstanceCount\": 1,\n    \"InstanceType\": \"ml.m5.large\",\n    \"InitialVariantWeight\": 1\n  }]\n}"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Choose an inference mode"
        },
        {
          "p": "A steady stream of interactive calls can justify a real-time endpoint. Large offline inputs may fit batch transform. Asynchronous inference can queue long-running work where supported. Serverless options can reduce idle capacity for suitable workloads but introduce startup trade-offs. Confirm model size, payload and timing requirements against the selected mode."
        },
        {
          "iq": [
            {
              "q": "Does uploading model.json to S3 create a serving endpoint?",
              "a": "No. The file still needs a compatible inference container, an execution identity and a deployed endpoint configuration or another compute path."
            }
          ]
        },
        {
          "task": "A model record exists yet the client cannot invoke it. Which state matters?",
          "solution": "Check the endpoint’s provisioning state and failure reason, then its region, name and caller permission. A registered artifact alone cannot receive traffic."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://docs.aws.amazon.com/sagemaker/latest/dg/realtime-endpoints.html\">docs.aws.amazon.com ↗</a> · <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://docs.aws.amazon.com/cli/latest/reference/sagemaker/create-endpoint-config.html\">Endpoint configuration ↗</a>"
        }
      ],
      "tags": [
        "SageMaker AI",
        "endpoint configuration",
        "variants"
      ],
      "mins": 8,
      "check": [
        "What determines the instance count in this example?",
        "The production variant configuration",
        "The number of features in the model",
        "Capacity settings are explicit operational choices.",
        1
      ],
      "quiz": [
        "SageMaker Basics",
        [
          "SageMaker offers managed infrastructure and tools for model development and deployment.",
          "Identity and access management controls which principals can perform actions on resources.",
          "Cloud platforms offer related resource categories with distinct identity, networking and billing rules."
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
      "title": "GCP & Azure Tour",
      "definition": "Cloud platforms offer related resource categories with distinct identity, networking and billing rules.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Translate an architecture across providers"
        },
        {
          "p": "Learn cloud services by responsibility. A Google Cloud design can combine Cloud Storage for artifacts, Artifact Registry for images and Cloud Run for an HTTP container or a managed prediction endpoint for model serving. An Azure design can combine Blob Storage, Azure Container Registry and an Azure Machine Learning managed online endpoint. The services differ in runtime contracts and permissions."
        },
        {
          "flow": [
            [
              "Artifact",
              "Bucket or blob"
            ],
            [
              "Image",
              "Container registry"
            ],
            [
              "Deployment",
              "Managed compute"
            ],
            [
              "Endpoint",
              "Authenticated requests"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Plan the infrastructure"
        },
        {
          "p": "For a Google Cloud rehearsal, package an image, choose a permitted region, configure the service identity and serving port, then deploy privately and test the expected JSON. In Azure ML, separate the online endpoint identity from the named model deployments behind it. Validate scoring code, environment, health checks and traffic allocation before promotion."
        },
        {
          "lang": "text",
          "label": "Service map · compare roles and requirements before migrating",
          "code": "Purpose         Google Cloud              Microsoft Azure\nVM              Compute Engine            Azure Virtual Machines\nObjects         Cloud Storage             Blob Storage\nImages          Artifact Registry         Azure Container Registry\nModel serving   Online prediction         Azure ML online endpoint"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Keep the model portable"
        },
        {
          "p": "Write one small prediction function and adapt the provider’s HTTP envelope around it. Store input schema, label order and representative fixtures with the model. Compare identical cases on both platforms and measure cold start, sustained throughput, data egress and observability. A successful container build says nothing about platform-specific health routes or token audiences."
        },
        {
          "iq": [
            {
              "q": "What commonly breaks during a lift-and-shift deployment?",
              "a": "The runtime may expect a different port, request envelope, service identity, artifact mount or health probe. Test the surrounding contract before changing the learned weights."
            }
          ]
        },
        {
          "task": "A provider wraps inputs in an instances array. How do you preserve the existing scoring function?",
          "solution": "Validate the outer request, iterate the instances through the same typed input and score functions, then reassemble responses in input order and define partial failure behaviour."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://docs.cloud.google.com/gemini-enterprise-agent-platform/machine-learning/predictions/deploy-model-console\">docs.cloud.google.com ↗</a> · <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://learn.microsoft.com/en-us/azure/machine-learning/concept-endpoints-online?view=azureml-api-2\">Azure online endpoints ↗</a> · <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://docs.cloud.google.com/run/docs/container-contract\">Cloud Run ↗</a>"
        }
      ],
      "tags": [
        "Google Cloud",
        "Azure ML",
        "managed endpoints"
      ],
      "mins": 8,
      "check": [
        "Which artifact best checks cross-provider consistency?",
        "Golden input and output fixtures",
        "Matching dashboard colours",
        "A fixed set of requests exposes differences in preprocessing, schemas and predictions.",
        0
      ],
      "quiz": [
        "GCP & Azure Tour",
        [
          "Cloud platforms offer related resource categories with distinct identity, networking and billing rules.",
          "Cost control combines usage measurement, budgets and enforceable resource limits.",
          "EC2 provides virtual machines. S3 stores objects addressed by bucket and key."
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
      "title": "GPU Instances & Pricing",
      "definition": "A GPU instance pairs accelerated compute with a host. Device memory limits which workloads fit.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Compare cost per completed prediction"
        },
        {
          "p": "A GPU accelerates suitable parallel workloads. A tiny three-weight logistic model is usually dominated by request overhead. Start with a CPU baseline. For a large model, budget device memory for weights, activations, runtime buffers and any attention cache. A seven-billion-parameter model at two bytes per parameter needs about 14 GB of raw weights before these extras."
        },
        {
          "flow": [
            [
              "Provision",
              "Hourly rate"
            ],
            [
              "Workload",
              "Useful throughput"
            ],
            [
              "Utilization",
              "Busy fraction"
            ],
            [
              "Compare",
              "Cost per 1,000"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Plan the infrastructure"
        },
        {
          "p": "Suppose machine A costs 1 unit per hour and completes 10 predictions per busy second. Machine B costs 3 units and completes 60. At full utilization, B costs half as much per prediction. At 10% utilization for B versus full utilization for A, B becomes five times more expensive. Measure finished requests meeting the quality and latency requirements."
        },
        {
          "lang": "python",
          "label": "Hypothetical rates in cost units · no live provider quotation",
          "code": "# Compute cost per 1,000 requests from hourly rate, RPS, and utilization\ndef per_thousand(rate, busy_rps, utilization):\n    return 1000*rate/(3600*busy_rps*utilization)\n# Compare unit request costs across high- and low-utilization profiles\nfor machine in [(1,10,1),(3,60,1),(3,60,.1)]:\n    print(machine,round(per_thousand(*machine),4))"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Plan for interruptions"
        },
        {
          "p": "Spot capacity may be interrupted. It can suit resumable training or batch work with checkpoints and idempotent output writes. Include lost progress, startup and waiting time in the comparison. For latency-critical traffic evaluate fallback capacity. Rates depend on region, machine type and pricing arrangement. Verify a fresh quote before spending."
        },
        {
          "iq": [
            {
              "q": "Why can a larger batch lower cost but worsen user experience?",
              "a": "It improves hardware utilization but callers wait while the batch forms. Measure queue time and tail latency alongside throughput."
            }
          ]
        },
        {
          "task": "At 60 predictions per busy second, what utilization must B exceed to beat A at full use?",
          "solution": "B needs 3/(60u) below 1/10, so u must exceed 0.5. At 50% the two costs tie under these assumptions."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/using-spot-instances.html\">docs.aws.amazon.com ↗</a>"
        }
      ],
      "tags": [
        "GPU sizing",
        "throughput",
        "spot capacity"
      ],
      "mins": 8,
      "check": [
        "Which denominator gives an honest unit cost?",
        "Completed requests meeting requirements",
        "All attempted requests including failures",
        "Failed or unusably late results still consume resources without providing the intended service.",
        1
      ],
      "quiz": [
        "GPU Instances & Pricing",
        [
          "Cloud platforms offer related resource categories with distinct identity, networking and billing rules.",
          "A GPU instance pairs accelerated compute with a host. Device memory limits which workloads fit.",
          "Cost control combines usage measurement, budgets and enforceable resource limits."
        ],
        1
      ],
      "workshop": {
        "block": 7,
        "line": 2,
        "guide": {
          "4": "Bind machine to each item of [(1, 10, 1), (3, 60, 1), (3, 60, 0.1)]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "2": "Return 1000 * rate / (3600 * busy_rps * utilization) to the caller. Execution leaves this function immediately. Which input would take a different exit?",
          "5": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "IAM & Security Basics",
      "definition": "Identity and access management controls which principals can perform actions on resources.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Give a workload only the access it needs"
        },
        {
          "p": "An identity is the principal making a request. A policy describes allowed or denied actions on resources, sometimes under additional conditions. An inference process reading one known model object needs a narrower permission than a training job writing a new release. Use separate roles and temporary credentials delivered by the platform. Keep administrator credentials outside the application."
        },
        {
          "flow": [
            [
              "Workload",
              "Assume allowed role"
            ],
            [
              "Action",
              "s3:GetObject"
            ],
            [
              "Resource",
              "Exact object ARN"
            ],
            [
              "Decision",
              "Evaluate policies"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Plan the infrastructure"
        },
        {
          "p": "The example allows reading one exact object key. Listing a bucket and reading an object are different actions with different resource types. If the object uses a customer-managed encryption key, the workload may also need appropriate decrypt permissions. If fetching a specific S3 version, check the corresponding version action. Evaluate all applicable policies, including explicit denies."
        },
        {
          "lang": "json",
          "label": "Illustrative identity policy statement · replace the example bucket",
          "code": "{\n  \"Version\":\"2012-10-17\",\n  \"Statement\":[{\n    \"Effect\":\"Allow\",\n    \"Action\":\"s3:GetObject\",\n    \"Resource\":\"arn:aws:s3:::example-model-bucket/models/qw-1/model.json\"\n  }]\n}"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Review access boundaries"
        },
        {
          "p": "The role’s trust policy determines who may assume it. The permissions policy governs what it may do afterward. Narrow trust to the intended service or workload. Keep development and production identities separate. For a denied request, identify the actual principal and resource, review logs and policy evaluation, and request the smallest justified change."
        },
        {
          "iq": [
            {
              "q": "Why avoid embedding a static access key in a Dockerfile?",
              "a": "It can persist in layers and copies. A workload identity can supply short-lived credentials without copying secrets into source or images."
            }
          ]
        },
        {
          "task": "Does the statement permit uploading a replacement model at the same key?",
          "solution": "No. PutObject is a separate action. Verify the role has no broader grants elsewhere before relying on the overall restriction."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html\">docs.aws.amazon.com ↗</a>"
        }
      ],
      "tags": [
        "IAM",
        "least privilege",
        "temporary credentials"
      ],
      "mins": 7,
      "check": [
        "Which identity should normally be able to publish a replacement artifact?",
        "A separate authorized release role",
        "Every prediction replica",
        "Separating writers from readers limits the effects of mistakes in request-serving code.",
        0
      ],
      "quiz": [
        "IAM & Security Basics",
        [
          "EC2 provides virtual machines. S3 stores objects addressed by bucket and key.",
          "A cloud model rollout publishes a version, routes requests and monitors service behaviour.",
          "Identity and access management controls which principals can perform actions on resources."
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
      "title": "Cost Control",
      "definition": "Cost control combines usage measurement, budgets and enforceable resource limits.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Estimate a monthly operating envelope"
        },
        {
          "p": "A model budget includes running compute, storage, data transfer, requests, observability and idle resources. Write the units beside every input. Multiply instance-hours by cost per instance-hour, stored GB-months by storage rate and chargeable outbound GB by transfer rate. Check whether rates already include another component to avoid double counting."
        },
        {
          "flow": [
            [
              "Compute",
              "2 × 100 h × 0.4"
            ],
            [
              "Storage",
              "50 × 0.02"
            ],
            [
              "Transfer",
              "100 × 0.08"
            ],
            [
              "Total",
              "89 units"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Plan the infrastructure"
        },
        {
          "p": "The example covers 200 instance-hours, 50 GB-months of storage and 100 GB of chargeable transfer. The subtotal is 80 + 1 + 8 = 89 units. A 15% planning reserve gives 102.35. This excludes taxes and other service charges. Use actual measured traffic and invoices to reconcile the forecast."
        },
        {
          "lang": "python",
          "label": "Illustrative workload model · replace every rate with an approved estimate",
          "code": "# Calculate compute, storage, and egress costs using exact Decimal math\nfrom decimal import Decimal as D\ncompute = 2*100*D(\"0.40\")\nstorage = 50*D(\"0.02\")\n# Multiply outbound GB by exact per-GB egress rate\negress = 100*D(\"0.08\")\n# Apply a 15% safety buffer and round to two decimal places\nsubtotal = compute+storage+egress\nprint(subtotal,(subtotal*D(\"1.15\")).quantize(D(\"0.01\")))"
        },
        {
          "sim": "qwprice"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Alerts are not hard caps"
        },
        {
          "p": "Billing data and notifications can lag. Configure budget alerts with an owner, service quotas, bounded scaling, log retention and automatic expiry for temporary environments where supported. Track resources left behind after stopping compute, such as volumes, snapshots, registries and load balancers. Verify cleanup against the inventory."
        },
        {
          "iq": [
            {
              "q": "Why can cost per request rise while traffic falls?",
              "a": "An always-on replica or fixed allocation remains billed across fewer successful requests. Compare minimum capacity, utilization and peak requirements before reducing redundancy."
            }
          ]
        },
        {
          "task": "Double transfer while keeping the other example terms fixed. What is the new subtotal?",
          "solution": "Transfer rises from 8 to 16, so the subtotal becomes 97 units before reserve. Check whether cross-region traffic explains the increase."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html\">docs.aws.amazon.com ↗</a>"
        }
      ],
      "tags": [
        "budgets",
        "egress",
        "unit economics"
      ],
      "mins": 7,
      "check": [
        "Does an email budget alert guarantee that spending stops at the limit?",
        "No",
        "Yes",
        "An alert reports usage. Enforcing bounds requires separate controls and monitoring.",
        1
      ],
      "quiz": [
        "Cost Control",
        [
          "Identity and access management controls which principals can perform actions on resources.",
          "Cost control combines usage measurement, budgets and enforceable resource limits.",
          "SageMaker offers managed infrastructure and tools for model development and deployment."
        ],
        1
      ],
      "workshop": {
        "block": 7,
        "line": 2,
        "guide": {
          "2": "Compute 2 * 100 and D('0.40') before applying Mult. Track units or tensor dimensions, then write the result beside compute.",
          "3": "Compute 50 and D('0.02') before applying Mult. Track units or tensor dimensions, then write the result beside storage.",
          "5": "Compute 100 and D('0.08') before applying Mult. Track units or tensor dimensions, then write the result beside egress.",
          "7": "Compute compute + storage and egress before applying Add. Track units or tensor dimensions, then write the result beside subtotal.",
          "8": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Deploy a Model on AWS",
      "definition": "A cloud model rollout publishes a version, routes requests and monitors service behaviour.",
      "blocks": [
        {
          "stage": "BEGINNER"
        },
        {
          "h": "Adapt QueueWise to the AWS serving contract"
        },
        {
          "p": "A container that works under ordinary Uvicorn may fail on managed inference infrastructure. The companion’s Dockerfile.aws runs python aws_app.py serve. Its FastAPI adapter listens on port 8080, handles health checks on /ping and accepts POST /invocations. It bundles the small JSON model in the image and reuses the existing typed prediction function. Rehearse locally before provisioning anything."
        },
        {
          "flow": [
            [
              "Container",
              "Port 8080"
            ],
            [
              "Registry",
              "Approved ECR image"
            ],
            [
              "Hosting",
              "Model and endpoint"
            ],
            [
              "Runtime",
              "InvokeEndpoint"
            ]
          ]
        },
        {
          "stage": "INTERMEDIATE"
        },
        {
          "h": "Plan the infrastructure"
        },
        {
          "p": "For an authorized AWS exercise, choose one supported region, confirm quotas and estimate costs. Create a private ECR repository, use its account-specific push instructions to publish the tested Linux image and record its digest. In SageMaker AI create a model using that image and a narrowly scoped execution role. The image already contains its weights. Create a real-time endpoint configuration referencing that model and an approved compatible instance type, then create an endpoint using the configuration. Wait for InService and inspect failure reasons if provisioning fails."
        },
        {
          "lang": "powershell",
          "label": "Local adapter rehearsal · use a second terminal for the two requests",
          "code": "# Build and run the SageMaker-compatible inference container locally\ndocker build -f Dockerfile.aws -t queuewise:aws-local .\ndocker run --rm -p 127.0.0.1:8080:8080 queuewise:aws-local serve\n# In another terminal inside QueueWise:\n# Verify /ping health check and /invocations prediction endpoint\nInvoke-RestMethod http://127.0.0.1:8080/ping\nInvoke-RestMethod http://127.0.0.1:8080/invocations -Method Post -ContentType application/json -InFile request.json\n# Only for your own provisioned endpoint with authorized AWS CLI access:\n# aws sagemaker-runtime invoke-endpoint --endpoint-name YOUR_ENDPOINT --content-type application/json --body fileb://request.json result.json"
        },
        {
          "stage": "ADVANCED"
        },
        {
          "h": "Verify and close the exercise"
        },
        {
          "p": "From an authorized AWS client invoke the endpoint using the request.json payload and application/json content type. Verify score, version and latency. The AWS runtime endpoint uses signed requests, not the local /invocations URL. Record the result, then remove the exercise endpoint, unused endpoint configuration and model record when no longer needed. Check ECR images, logs, storage and billing separately. These actions can incur charges and the local kit performs none automatically."
        },
        {
          "iq": [
            {
              "q": "Why can a container pass a local web test but fail health checks in managed hosting?",
              "a": "The platform may override the startup command, call a different health route or require a specific port. Validate the exact image and provider interface."
            }
          ]
        },
        {
          "task": "Which files would you inspect for a 404 from /invocations before investigating model quality?",
          "solution": "Check Dockerfile.aws and aws_app.py. The default Dockerfile serves the ordinary /v1/predict API instead."
        },
        {
          "sources6": "<a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://docs.aws.amazon.com/sagemaker/latest/dg/your-algorithms-inference-code.html\">docs.aws.amazon.com ↗</a> · <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://docs.aws.amazon.com/cli/latest/reference/sagemaker-runtime/invoke-endpoint.html\">InvokeEndpoint ↗</a>"
        },
        {
          "h": "Finish a deployment rehearsal"
        },
        {
          "p": "Choose one provider. Estimate the budget, prepare a reversible revision and use an isolated test service. Send synthetic requests and compare the returned version and prediction with local output. Record the rollback command before the change. After the test stop compute, remove temporary storage and check the billing dashboard for retained resources."
        },
        {
          "code": "# Gate deployment promotion on parity, zero errors, and monthly budget\ndef decide(version_ok, same_prediction, failure_count, monthly_estimate, budget):\n    if not version_ok or not same_prediction or failure_count:\n        return \"rollback\"\n    # Enforce monthly budget cap after correctness checks pass\n    return \"stop and resize\" if monthly_estimate > budget else \"review\"\n# Test over-budget and prediction-mismatch deployment decisions\nprint(decide(True,True,0,45,30))\nprint(decide(True,False,0,20,30))",
          "label": "Finish a deployment rehearsal",
          "lang": "python",
          "verify": "run",
          "out": "stop and resize\nrollback"
        },
        {
          "task": "What evidence distinguishes a real deployment from this simulation?",
          "solution": "Record revision, sanitized request and response, timestamps, latency, actual resource inventory and cleanup confirmation. Never represent this local rule as a live service."
        }
      ],
      "tags": [
        "SageMaker container",
        "ECR",
        "endpoint invocation"
      ],
      "mins": 19,
      "check": [
        "What is the expected decision for the supplied 42-minute ticket with two repeats?",
        "Review under qw-1",
        "Reject it because the score is below 0.5",
        "The model’s selected cutoff is 0.15. The adapter preserves that policy.",
        1
      ],
      "quiz": [
        "Deploy a Model on AWS",
        [
          "EC2 provides virtual machines. S3 stores objects addressed by bucket and key.",
          "A GPU instance pairs accelerated compute with a host. Device memory limits which workloads fit.",
          "A cloud model rollout publishes a version, routes requests and monitors service behaviour."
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
      "title": "Find the serving break-even point",
      "definition": "The break-even volume is where two cost models are equal under stated capacity assumptions.",
      "blocks": [
        {
          "p": "A warm service costs 72 illustrative units per month. A metered alternative has a fixed charge of 12 plus 0.0003 per completed request. Find the volume where they cost the same. Assume the warm service stays within capacity and both satisfy the same performance target."
        },
        {
          "flow": [
            [
              "Fixed gap",
              "72 − 12 = 60"
            ],
            [
              "Variable",
              "0.0003 per call"
            ],
            [
              "Break-even",
              "200,000 calls"
            ],
            [
              "Check",
              "Capacity and latency"
            ]
          ]
        },
        {
          "h": "Trace the example"
        },
        {
          "p": "Set 72 equal to 12 + 0.0003n. Subtracting 12 and dividing by the per-call rate gives 200,000. At 50,000 calls metered cost is 27. At 300,000 it is 102, so the fixed service is cheaper under the assumptions. Use decimal arithmetic for the example rates."
        },
        {
          "sim": "qwprice"
        },
        {
          "h": "Run the experiment"
        },
        {
          "setup": "cloud"
        },
        {
          "lang": "python",
          "label": "lab_cloud.py",
          "code": "# Solve break-even request count between warm and metered serving\nfrom decimal import Decimal as D\nwarm,base,rate = D(\"72\"),D(\"12\"),D(\"0.0003\")\nn = (warm-base)/rate\n# Compare monthly costs below, at, and above break-even volume\nassert n==200000\nfor count in [50000,200000,300000]:\n    print(count,\"warm\",warm,\"metered\",base+count*rate)",
          "out": "50000 warm 72 metered 27.0000\n200000 warm 72 metered 72.0000\n300000 warm 72 metered 102.0000"
        },
        {
          "h": "What the result tells you"
        },
        {
          "p": "The practical decision changes when the warm service needs a second replica for peak traffic. Price the peak, egress, failures, idle capacity and any provisioned concurrency. A low monthly average can hide a sharp hourly peak. Use actual regional prices before making a purchase."
        },
        {
          "task": "If two warm replicas together cost 144, what is the new break-even volume?",
          "solution": "Subtract 12 from 144 and divide 132 by 0.0003. The result is 440,000 calls. Confirm both options still meet the same availability target."
        },
        {
          "bridge": "cloud:6",
          "name": "Cost Control"
        }
      ],
      "tags": [
        "Chapter lab",
        "cost",
        "utilization",
        "break-even"
      ],
      "mins": 14,
      "check": [
        "At 200,000 requests which option wins on the original simplified cost?",
        "They tie",
        "Metered is always cheaper",
        "The variable component reaches 60 and combines with the fixed 12 to equal 72.",
        1
      ],
      "quiz": [
        "Find the serving break-even point",
        [
          "A cloud model rollout publishes a version, routes requests and monitors service behaviour.",
          "A GPU instance pairs accelerated compute with a host. Device memory limits which workloads fit.",
          "The break-even volume is where two cost models are equal under stated capacity assumptions."
        ],
        2
      ],
      "transfer": [
        "A service runs two ₹6/hour replicas for 24 hours and sends 10 GB at ₹2/GB. What is the daily total in rupees?",
        "Compute plus network.",
        308.0,
        "2 × 6 × 24 + 10 × 2 = 308. Add storage and idle standby separately. Divide by successful requests for comparable unit costs."
      ],
      "workshop": {
        "block": 7,
        "line": 2,
        "guide": {
          "2": "Evaluate (D('72'), D('12'), D('0.0003')) before assigning (warm, base, rate). Record its type and locate the first subsequent read. What shape or range does that read require?",
          "3": "Compute warm - base and rate before applying Div. Track units or tensor dimensions, then write the result beside n.",
          "5": "The invariant is n == 200000. Construct one failing input. Keep essential runtime validation outside assert because optimized Python can remove it.",
          "6": "Bind count to each item of [50000, 200000, 300000]. Trace one iteration and then an empty iterable. Check which variables survive the loop.",
          "7": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    }
  ]
});
