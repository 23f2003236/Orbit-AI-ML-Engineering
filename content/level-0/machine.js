registerChapter({
  "id": "machine",
  "level": "L0",
  "name": "Your computer and workspace",
  "icon": "",
  "desc": "Learn where files live, how programs use memory and how to run your first script. If Python is not installed, you can still follow the first two demonstrations on paper.",
  "intro": [
    "Learn where files live, how programs use memory and how to run your first script. If Python is not installed, you can still follow the first two demonstrations on paper.",
    "Create one practice folder, locate it from the terminal and explain what disappears when a process ends.",
    "saved file → interpreter → running process → output"
  ],
  "lessons": [
    {
      "title": "CPU, RAM, disk and GPU",
      "definition": "Storage holds files after shutdown. RAM is working space for running programs. A CPU executes general instructions. A GPU can perform many similar numerical operations in parallel.",
      "mins": 8,
      "tags": [
        "Your computer and workspace",
        "CPU, RAM, disk and GPU"
      ],
      "blocks": [
        {
          "p": "Picture a cupboard, a workbench and a cook. A recipe stored in the cupboard must be opened at the bench before work can start. Model files on disk are like that recipe. Starting a model also needs working memory. A dedicated GPU can have its own memory, called VRAM."
        },
        {
          "flow": [
            [
              "Step 1",
              "Stored weights"
            ],
            [
              "Step 2",
              "Load into memory"
            ],
            [
              "Step 3",
              "Compute"
            ],
            [
              "Step 4",
              "Save result"
            ]
          ]
        },
        {
          "h": "Predict the result"
        },
        {
          "code": "# Define number of floats and byte width per 32-bit value\nvalues = 1000\nbytes_per_value = 4\n# Multiply count by element size to compute total memory footprint in bytes\nraw_bytes = values * bytes_per_value\nprint(raw_bytes)",
          "lang": "python",
          "label": "Read from top to bottom",
          "out": "4000"
        },
        {
          "h": "Trace the program"
        },
        {
          "p": "If a record contains 1000 values and each value takes four bytes, the raw data occupies 4000 bytes. A byte is a unit of storage. A million bytes make one decimal megabyte. A program also needs space for its own objects and intermediate results."
        },
        {
          "h": "Check yourself"
        },
        {
          "p": "How many raw bytes for three such records?"
        },
        {
          "iq": [
            {
              "q": "How many raw bytes for three such records?",
              "a": "12000 bytes before metadata and program overhead. Doubling the number of values doubles this estimate."
            }
          ]
        }
      ],
      "check": [
        "A model fits on disk. Is that enough to run it?",
        "Check working memory too",
        "Disk size is the only limit",
        "Memory for input, intermediate values and active requests can exceed the file size. Start this book on a CPU. Accelerator exercises are optional.",
        1
      ],
      "quiz": [
        "CPU, RAM, disk and GPU",
        [
          "The terminal is a window for text commands. A shell reads those commands. A Python interpreter reads Python statements. They accept different instructions.",
          "Storage holds files after shutdown. RAM is working space for running programs. A CPU executes general instructions. A GPU can perform many similar numerical operations in parallel.",
          "A client requests work. A server receives requests and sends responses. A local server runs on your own computer. A URL gives a client the address of a resource."
        ],
        1
      ],
      "workshop": {
        "block": 3,
        "line": 2,
        "guide": {
          "1": "Evaluate 1000 before assigning values. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "2": "Evaluate 4 before assigning bytes_per_value. Record its type and locate the first subsequent read. What shape or range does that read require?",
          "4": "Compute values and bytes_per_value before applying Mult. Track units or tensor dimensions, then write the result beside raw_bytes.",
          "5": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Files, folders, extensions and paths",
      "definition": "A file has a name and contents. A folder groups files. A path tells a program where to look. A file extension is a naming convention such as .py for Python source.",
      "mins": 8,
      "tags": [
        "Your computer and workspace",
        "Files, folders, extensions and paths"
      ],
      "blocks": [
        {
          "p": "Create an empty folder named orbit-practice in Documents. In Windows Explorer turn on file name extensions. Open that folder in your editor. When you save hello.py, confirm the name does not secretly end in .txt. A text file can contain a program, but the editor does not automatically execute it."
        },
        {
          "flow": [
            [
              "Step 1",
              "Working folder"
            ],
            [
              "Step 2",
              "notes subfolder"
            ],
            [
              "Step 3",
              "hello.py file"
            ]
          ]
        },
        {
          "h": "Predict the result"
        },
        {
          "code": "# Import Path for cross-platform filesystem path handling\nfrom pathlib import Path\n# Join directory and filename using the / operator\nfile = Path(\"notes\") / \"hello.py\"\n# Extract the filename with extension and the suffix separately\nprint(file.name)\nprint(file.suffix)",
          "lang": "python",
          "label": "Read from top to bottom",
          "out": "hello.py\n.py"
        },
        {
          "h": "Trace the program"
        },
        {
          "p": "An absolute path begins at a filesystem root. A relative path starts in the current working folder. In the example below, the first line borrows Python’s Path tool. The slash combines two parts. Creating a path value does not create the actual file."
        },
        {
          "h": "Check yourself"
        },
        {
          "p": "How would you tell hello.py.txt apart from hello.py?"
        },
        {
          "iq": [
            {
              "q": "How would you tell hello.py.txt apart from hello.py?",
              "a": "Inspect the last extension. Path reports .txt for the first name. Rename the actual file, keeping its plain text contents."
            }
          ]
        }
      ],
      "check": [
        "What happens if you run the same relative path from another folder?",
        "It can point somewhere else",
        "It always identifies the original file",
        "Paths depend on the working folder. Print the current folder before changing packages when a program cannot find a file.",
        1
      ],
      "quiz": [
        "Files, folders, extensions and paths",
        [
          "A file has a name and contents. A folder groups files. A path tells a program where to look. A file extension is a naming convention such as .py for Python source.",
          "A client requests work. A server receives requests and sends responses. A local server runs on your own computer. A URL gives a client the address of a resource.",
          "The terminal is a window for text commands. A shell reads those commands. A Python interpreter reads Python statements. They accept different instructions."
        ],
        0
      ],
      "workshop": {
        "block": 3,
        "line": 3,
        "guide": {
          "3": "Compute Path('notes') and 'hello.py' before applying Div. Track units or tensor dimensions, then write the result beside file.",
          "5": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "6": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Terminal, shell and interpreter",
      "definition": "The terminal is a window for text commands. A shell reads those commands. A Python interpreter reads Python statements. They accept different instructions.",
      "mins": 8,
      "tags": [
        "Your computer and workspace",
        "Terminal, shell and interpreter"
      ],
      "blocks": [
        {
          "p": "Install a maintained Python 3.13 release for the practice kit from python.org/downloads if needed. On Windows open the practice folder and type powershell into the Explorer address bar. In that window enter Get-Location, then Get-ChildItem, then py -3.13 --version. On macOS or Linux open Terminal in the folder and use pwd, ls and python3.13 --version. If the final command is absent, install Python before continuing."
        },
        {
          "flow": [
            [
              "Step 1",
              "Save hello.py"
            ],
            [
              "Step 2",
              "Run the command"
            ],
            [
              "Step 3",
              "Read two lines"
            ]
          ]
        },
        {
          "h": "Predict the result"
        },
        {
          "code": "# Print a greeting string to standard output\nprint(\"Hello, engineer\")\n# Evaluate an integer addition expression and print the result\nprint(2 + 3)",
          "lang": "python",
          "label": "Read from top to bottom",
          "out": "Hello, engineer\n5"
        },
        {
          "h": "Trace the program"
        },
        {
          "p": "Save the following as hello.py in that folder. In PowerShell enter py -3.13 hello.py. On macOS or Linux use python3.13 hello.py. Do not type a leading prompt symbol. Quotation marks tell Python to treat the enclosed words as text."
        },
        {
          "h": "Check yourself"
        },
        {
          "p": "Why might editing the file leave the result unchanged?"
        },
        {
          "iq": [
            {
              "q": "Why might editing the file leave the result unchanged?",
              "a": "The file may be unsaved or a different file may be running. Save it and compare the full path in the editor with the terminal folder."
            }
          ]
        }
      ],
      "check": [
        "You see three greater-than signs. Where are you?",
        "Inside interactive Python",
        "At the file manager",
        "Enter exit() to return to the shell before entering a command such as py -3.13 hello.py. If the terminal says file not found, check the working folder and actual filename.",
        0
      ],
      "quiz": [
        "Terminal, shell and interpreter",
        [
          "A process is a running instance of a program. Its interpreter, working folder and source path are separate facts you can inspect.",
          "The terminal is a window for text commands. A shell reads those commands. A Python interpreter reads Python statements. They accept different instructions.",
          "A file has a name and contents. A folder groups files. A path tells a program where to look. A file extension is a naming convention such as .py for Python source."
        ],
        1
      ],
      "workshop": {
        "block": 3,
        "line": 3,
        "guide": {
          "1": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "3": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "From browser to server",
      "definition": "A client requests work. A server receives requests and sends responses. A local server runs on your own computer. A URL gives a client the address of a resource.",
      "mins": 8,
      "tags": [
        "Your computer and workspace",
        "From browser to server"
      ],
      "blocks": [
        {
          "p": "Opening a saved HTML file is like reading a downloaded menu. A live order needs a kitchen to receive it. A website can be static while its application calls a separate service. On your own machine 127.0.0.1 is the loopback address. A port identifies the service at that address."
        },
        {
          "flow": [
            [
              "Step 1",
              "Client"
            ],
            [
              "Step 2",
              "Host and port"
            ],
            [
              "Step 3",
              "Route"
            ],
            [
              "Step 4",
              "Response"
            ]
          ]
        },
        {
          "h": "Predict the result"
        },
        {
          "code": "# Import urlsplit to decompose a URL into network and path components\nfrom urllib.parse import urlsplit\naddress = urlsplit(\"http://127.0.0.1:8000/ask\")\n# Inspect the parsed host IP, TCP port number, and request path\nprint(address.hostname)\nprint(address.port)\nprint(address.path)",
          "lang": "python",
          "label": "Read from top to bottom",
          "out": "127.0.0.1\n8000\n/ask"
        },
        {
          "h": "Trace the program"
        },
        {
          "p": "Look at the example URL before running the parser. The scheme says how to communicate. The host identifies where to connect, the port selects a service and /ask selects a resource. Parsing this string does not send a request."
        },
        {
          "h": "Check yourself"
        },
        {
          "p": "What changes when the service moves from port 8000 to 8001?"
        },
        {
          "iq": [
            {
              "q": "What changes when the service moves from port 8000 to 8001?",
              "a": "The port in the request changes. The path can stay /ask. Update the configured address before changing the handler."
            }
          ]
        }
      ],
      "check": [
        "Does parsing the address start the service?",
        "No, a server must already be running",
        "Yes, parsing starts the server",
        "A refused connection and an HTTP 404 are different. A 404 means an HTTP service responded. A refused connection has no successful HTTP response from that port.",
        1
      ],
      "quiz": [
        "From browser to server",
        [
          "Storage holds files after shutdown. RAM is working space for running programs. A CPU executes general instructions. A GPU can perform many similar numerical operations in parallel.",
          "A file has a name and contents. A folder groups files. A path tells a program where to look. A file extension is a naming convention such as .py for Python source.",
          "A client requests work. A server receives requests and sends responses. A local server runs on your own computer. A URL gives a client the address of a resource."
        ],
        2
      ],
      "workshop": {
        "block": 3,
        "line": 2,
        "guide": {
          "2": "Evaluate the arguments to urlsplit and call it before binding address. Check the returned type. A function that mutates in place may return None.",
          "4": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "5": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "6": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    },
    {
      "title": "Audit the file you actually ran",
      "definition": "A process is a running instance of a program. Its interpreter, working folder and source path are separate facts you can inspect.",
      "mins": 8,
      "tags": [
        "Your computer and workspace",
        "Audit the file you actually ran"
      ],
      "blocks": [
        {
          "p": "Create a second file in the practice folder. Save this example as lab_machine.py and run it using the same command pattern as hello.py. You will see three facts about the actual process. File location and working folder may differ when an editor launches a script."
        },
        {
          "flow": [
            [
              "Step 1",
              "Interpreter"
            ],
            [
              "Step 2",
              "Current folder"
            ],
            [
              "Step 3",
              "Script name"
            ]
          ]
        },
        {
          "h": "Predict the result"
        },
        {
          "setup": "machine"
        },
        {
          "code": "# Import sys and Path to inspect the active Python runtime environment\nimport sys\nfrom pathlib import Path\n# Print the interpreter binary name, current working directory, and script filename\nprint(Path(sys.executable).name)\nprint(Path.cwd().name)\nprint(Path(__file__).name)",
          "lang": "python",
          "label": "Reference solution · run and modify",
          "out": "python.exe\npractice\nlab_machine.py\n(example filenames only)"
        },
        {
          "h": "Trace the program"
        },
        {
          "p": "sys and pathlib are bundled with Python. The first print names the executable that runs the program. The second identifies the working folder. The last line uses a special name supplied when a file runs as a script. Paths vary by computer."
        },
        {
          "h": "Check yourself"
        },
        {
          "p": "The source path is correct but a relative CSV is missing. What do you inspect next?"
        },
        {
          "iq": [
            {
              "q": "The source path is correct but a relative CSV is missing. What do you inspect next?",
              "a": "Compare the working folder with the folder containing that CSV. Navigate to the intended directory or supply the correct path."
            }
          ]
        }
      ],
      "check": [
        "Which value tells you where a relative input file is resolved?",
        "The working folder",
        "The executable name",
        "A program can run from one folder while reading a script stored in another. The example requires a saved .py file because the interactive shell may not define __file__.",
        0
      ],
      "quiz": [
        "Audit the file you actually ran",
        [
          "A process is a running instance of a program. Its interpreter, working folder and source path are separate facts you can inspect.",
          "Storage holds files after shutdown. RAM is working space for running programs. A CPU executes general instructions. A GPU can perform many similar numerical operations in parallel.",
          "A file has a name and contents. A folder groups files. A path tells a program where to look. A file extension is a naming convention such as .py for Python source."
        ],
        0
      ],
      "transfer": [
        "You have 12 GiB free. Downloading a 3 GiB archive creates 7 GiB of files before cleanup. How many GiB remain at peak disk use?",
        "Both copies coexist.",
        2.0,
        "12 − 3 − 7 = 2. A second temporary 3 GiB copy would fail. Move the archive to another volume or stream the extraction."
      ],
      "workshop": {
        "block": 4,
        "line": 4,
        "guide": {
          "4": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "5": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result.",
          "6": "Compute the arguments from left to right, then display them. Printing returns None. Predict the display before checking the recorded result."
        }
      }
    }
  ]
});
