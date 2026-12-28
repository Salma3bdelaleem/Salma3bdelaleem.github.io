/* All the text on the site lives here. Edit this file to change the words.
   About, contact and every project are separate workflows, each on its own board. Nothing in one of them belongs to another.
   A project starts with "trigger": [what happens, short line, icon, text, result]. A step is [title, text, short line, icon, result],
   and 'ai' at the end marks a step where AI does the work. Icons are in icons.js, and the moving results in outputs.js. */
window.CONTENT = {
  name: 'Salma Abdelaleem',
  role: 'AI & Software Engineer',
  /* Two short lines under the name */
  lead: ['Raw data goes in.', 'Software that thinks comes out.'],

  /* What is connected to the name on the first screen: [label, title, text, icon, extra].
     since: the month the work began, and the card shows one dot for every month up to today. gpa: drawn as a ring, out of 4. */
  about: [
    ['Who I am', 'Engineer of complete AI systems', 'I design and develop artificial intelligence systems that solve practical problems in industry and everyday life. My work covers every stage: understanding the problem, preparing the data, building and testing the AI, and delivering complete software.', 'person'],
    ['Where I work', 'Measuresoft', 'An international company specialised in SCADA and data acquisition. Its systems collect, display and record drilling and well data for oil and gas.', '', { logo: 'img/measuresoft.png', since: '2026-02', when: 'Feb 2026 to present' }],
    ['Education', 'Delta University', 'Faculty of Artificial Intelligence, 2022 to 2026.', 'cap'],
    ['Grade', 'Excellent with honours', 'Class of 2026.', 'medal', { gpa: 3.704 }]
  ],

  projectsTitle: 'Projects',
  projectsLine: 'Seven projects, each presented as a workflow of its own. Select any step to view its result. All visuals use sample data.',

  contactTitle: 'Tell me what you want to build',
  contactLine: 'Pick the way that suits you. Every one of them reaches me.',
  contact: [
    ['Email', 'salma3bdelaleem@gmail.com', 'mail', 'mailto:salma3bdelaleem@gmail.com'],
    ['Phone', '01555790976', 'phone', 'tel:+201555790976'],
    ['LinkedIn', '', 'linkedin', 'https://www.linkedin.com/in/salma3bdelaleem'],
    ['GitHub', '', 'github', 'https://github.com/Salma3bdelaleem']
  ],

  projects: [
    {
      id: 'ppe',
      trigger: ['A person enters the site', 'Live cameras', 'camera', 'Connected cameras provide a continuous live feed. IP cameras, webcams and recorded video are supported.', 'New frame received'],
      title: 'PPE Monitor',
      kind: 'Workplace safety, desktop application',
      line: 'Monitors live cameras and identifies missing safety equipment.',
      text: [
        'PPE Monitor is a Windows desktop application that monitors multiple cameras in real time. It applies artificial intelligence to verify that every person on site is wearing the required protective equipment, and it operates without an internet connection.',
        'The inspection covers masks, gloves, helmets, glasses, safety shoes, vests and coveralls.'
      ],
      steps: [
        ['Detect people', 'The AI analyses each camera feed and locates every person in view before the equipment is inspected.', 'AI detection', 'person', 'Three people detected', 'ai'],
        ['Inspect the equipment', 'The AI identifies each required item and recognises when one is absent, such as a missing helmet.', 'Required equipment', 'scan', 'Helmet missing', 'ai'],
        ['Match equipment to people', 'Each item is assigned to the person wearing it, and every individual is tracked across frames.', 'Continuous tracking', 'link', 'Equipment assigned'],
        ['Validate the alert', 'An alert requires an item to be missing in at least 70% of observations over several seconds, to limit false alarms.', '70% threshold', 'list', 'Missing in 7 of 10'],
        ['Record the violation', 'Each violation is stored with an image and the list of missing items, and an audible alert is triggered.', 'Image and details', 'bell', 'Violation recorded']
      ],
      details: [
        ['Cameras', 'Supports IP cameras over RTSP, webcams and video files in a single window, with separate equipment requirements for each camera.'],
        ['Reporting', 'Violation history with filters, CSV export, charts and a compliance rate calculated from the recorded data.'],
        ['Reliability', 'Reconnects automatically when a camera loses its connection or stops responding.'],
        ['Privacy', 'Video and records remain on the local computer. The application opens no network ports and never displays or logs camera passwords.'],
        ['Deployment', 'Delivered as a standalone, ready-to-run Windows application.']
      ],
      stack: ['Python', 'YOLO', 'OpenVINO', 'OpenCV', 'PyQt6', 'SQLite']
    },
    {
      id: 'scadaml',
      trigger: ['Drilling begins', 'PLC and NI hardware', 'chip', 'The PLC reads switches, pulses and transmitters, while the NI device samples analog voltages.', 'Raw signals'],
      title: 'SCADAML',
      kind: 'Measuresoft',
      line: 'Turns rig signals into drilling depth, rig status and live monitoring screens.',
      text: [
        'A desktop SCADA application for drilling rigs. It acquires signals from PLC and data acquisition hardware, derives the drilling channels from them, and presents the operation on live screens. It also records the data and raises alarms.',
        'I develop it as part of a team, with a focus on depth tracking and the monitoring screens. The readings in the illustrations are sample data and show only a small part of the channels.'
      ],
      steps: [
        ['Build the channels', 'Signals are calibrated to engineering units, and further parameters such as WOB and ROP are calculated from them.', 'Measured and calculated', 'list', 'Channels updating'],
        ['Track the depth', 'Block movement is converted into bit depth and hole depth according to what the rig is doing.', 'Block, bit and hole', 'depth', 'Depth tracked'],
        ['Detect the rig status', 'Live readings are compared with configurable limits to identify the activity and the time spent in it.', 'Nine rig activities', 'derrick', 'Rig status identified'],
        ['Monitor the operation', 'Screens are assembled from charts, gauges and rig views, each connected to a live channel.', 'Custom live screens', 'monitor', 'Monitoring screen live']
      ],
      detailsTitle: 'My contribution',
      details: [
        ['Depth tracking', 'Block position, bit depth, hole depth and casing depth, with rate of penetration and trip speed.'],
        ['Monitoring screens', 'Charts, gauges and their display options in the drag-and-drop screen builder, with undo and channel controls.'],
        ['Rig status', 'Detection of nine activities, including drilling, tripping, connections and circulation, with the time spent in each.'],
        ['Hydraulics', 'Two mud flow models, pressure losses along the drill string and annulus, and bit hydraulics.'],
        ['Well geometry', 'Drill string and casing configuration, Excel import and a borehole schematic.'],
        ['Mud system', 'Tank selection, support for six pumps and calculation of the mud lag time.']
      ],
      stack: ['Python', 'PyQt6', 'Snap7', 'NI-DAQmx', 'Plotly']
    },
    {
      id: 'drilling-log',
      trigger: ['New well data arrives', 'Excel files', 'sheet', 'Drilling, gas and cuttings data are supplied as Excel files, with every row tied to its depth.', 'Readings received'],
      title: 'Drilling Log',
      kind: 'Measuresoft',
      line: 'Produces printed well logs that present drilling and geological data by depth.',
      text: [
        'A desktop application that combines well information, drilling parameters, gas readings and cuttings in a single log. The live preview matches the printed result exactly.',
        'I developed most of the application, from data import to the printed log. The readings in the illustrations are sample data.'
      ],
      steps: [
        ['Import the data', 'Well details are entered in the application, and the parameters and units of each Excel file are verified before import.', 'Drilling, gas and cuttings', 'bring', 'Data imported'],
        ['Configure the tracks', 'Parameters such as ROP, WOB and Total Gas are arranged in tracks, each curve with its own range, colour and line style.', 'Linear or logarithmic', 'columns', 'Tracks configured'],
        ['Map the rock layers', 'The rock percentages in the cuttings are converted into an interpreted lithology column.', 'Cuttings to lithology', 'layers', 'Lithology interpreted'],
        ['Preview and print', 'The log is exported to PDF, printed by page, or produced as a continuous strip up to 60 inches wide.', 'PDF or plotter roll', 'print', 'Log printed']
      ],
      details: [
        ['Parameters', 'Nine standard drilling parameters, total gas and the C1 to C5 gases, in addition to custom parameters.'],
        ['Symbol library', 'Lithology, engineering, shows, minerals and fossils, with support for imported symbols.'],
        ['Well records', 'Each well is saved in a local database and can be reopened with all of its data.'],
        ['Inspection', 'Hovering over a curve displays the depth and the exact readings at that point.'],
        ['Safe editing', 'Undo and redo are supported, with a warning before closing unsaved work.'],
        ['User guide', 'An integrated manual includes searchable abbreviations and codes.']
      ],
      stack: ['Python', 'PyQt6', 'SQLite', 'Excel import', 'PDF printing']
    },
    {
      id: 'gas-monitor',
      trigger: ['A gas sample arrives', 'Gas bench', 'flask', 'A mixed gas sample enters the bench for analysis.', 'Sample received'],
      title: 'Gas Monitor',
      kind: 'Measuresoft',
      line: 'Displays live gas readings and identifies each gas in the sample.',
      text: [
        'A desktop application that presents the readings of the company\'s gas bench in real time. I developed the application and the server that supplies it with data. The readings in the illustrations are sample data.'
      ],
      steps: [
        ['Measure', 'Total gas is measured continuously, while each sample is separated into its gases.', 'Total Gas and C1 to C5', 'gauge', 'Gases separated'],
        ['Stream', 'New readings are sent from the bench to the application as they arrive.', 'WebSocket', 'wave', 'Readings received'],
        ['Identify the gases', 'Each gas leaves the column at its own time, which identifies its peak.', 'By retention time', 'tag', 'Gases identified'],
        ['Visualise', 'Current values, the latest analysis and the trend are presented on one screen.', 'Live screen', 'chart', 'Screen updated']
      ],
      details: [
        ['Saved analyses', 'Recorded files open in a separate window from the live data.'],
        ['Simulator', 'The application can run on simulated data, without the bench.'],
        ['Connection', 'Reconnects automatically after an interruption.']
      ],
      stack: ['Python', 'PySide6', 'PyQtGraph', 'WebSocket', 'Raspberry Pi']
    },
    {
      id: 'lumeria',
      trigger: ['A traveller explores Egypt', 'Mobile application', 'pin', 'Each destination is presented with its story, ticket prices, opening hours and booking information.', 'Destination opened'],
      title: 'Lumeria',
      kind: 'Graduation project, co-founder',
      line: 'A mobile guide to the places, statues and inscriptions of Egypt.',
      text: [
        'Lumeria is a mobile application for discovering Egypt. It began as a graduation project, was founded by a team of four, and is available on Google Play in English, Arabic, French and Spanish.'
      ],
      link: ['View on Google Play', 'https://play.google.com/store/apps/details?id=app.lumeria.egypt'],
      mine: 'I developed the computer vision features, statue recognition and hieroglyph translation, using YOLO. My teammates developed the other parts of the application.',
      steps: [
        ['Recommend places', 'The application suggests destinations similar to those the traveller likes.', 'Based on what they like', 'heart', 'Places recommended', 'ai'],
        ['Recognise the statue', 'A photograph from the camera or the gallery is enough to identify the statue.', 'YOLO', 'statue', 'Statue identified', 'ai'],
        ['Meet it in AR', 'The statue appears in the room and narrates its own story in several languages.', 'Augmented reality', 'cube', 'Statue speaking'],
        ['Translate hieroglyphs', 'The signs in a photographed inscription are detected, then translated and explained.', 'YOLO', 'glyph', 'Inscription read', 'ai'],
        ['Ask the assistant', 'A chatbot answers questions about Egypt, its history and its landmarks.', 'Chatbot', 'chat', 'Question answered', 'ai']
      ],
      detailsTitle: 'In the application',
      details: [
        ['Destinations', 'Stories, ticket prices, opening hours and booking information.'],
        ['Statues', 'Identified from a photograph, then presented in augmented reality with a narrated story.'],
        ['Hieroglyphs', 'Translated and explained from a photograph. I annotated the training images in Roboflow.'],
        ['Guidance', 'Personal recommendations and an assistant that answers questions.']
      ],
      stack: ['YOLO', 'Computer vision', 'Roboflow', 'Python']
    },
    {
      id: 'ocr',
      trigger: ['A card is photographed', 'Any angle', 'image', 'A single photograph of the front of the card is sufficient, even at an angle.', 'Tilted photograph'],
      title: 'Egyptian ID reader',
      kind: 'Freelance',
      line: 'Converts a photograph of an Egyptian national ID card into structured text.',
      text: [
        'An API designed for the Egyptian national ID card. From one photograph of the front, it extracts the name, address, 14-digit national ID number and date of birth, including from tilted or angled images.'
      ],
      steps: [
        ['Align the card', 'SIFT features match the photograph to a template of the Egyptian card and correct its perspective.', 'SIFT matching', 'frame', 'Card aligned'],
        ['Enhance the image', 'Lighting is corrected, noise is removed, and each field is cropped.', 'Lighting and noise', 'adjust', 'Image enhanced'],
        ['Extract the text', 'EasyOCR reads the Arabic text, while the ID number is enhanced and processed separately.', 'EasyOCR', 'text', 'Three fields extracted', 'ai'],
        ['Verify the results', 'Arabic words are checked against a dictionary, and the date of birth is derived from the ID number.', 'Dictionary check', 'check', 'Four fields verified']
      ],
      details: [
        ['Image quality', 'When a card cannot be matched, the API requests a new photograph instead of returning uncertain results.']
      ],
      stack: ['Python', 'OpenCV', 'SIFT', 'EasyOCR', 'FastAPI']
    },
    {
      id: 'safehaven',
      trigger: ['Daily life at home', 'Camera and smart watch', 'home', 'A camera and a smart watch support an elderly person who lives alone.', 'Monitoring started'],
      title: 'SafeHaven',
      kind: 'IoT and AI, team project',
      line: 'Monitors the movement and vital signs of an elderly person.',
      text: [
        'SafeHaven supports elderly people who live alone, in two ways. A camera follows the movement of the body and recognises a fall. A smart watch measures the vital signs, so that a risk is noticed before it becomes critical.'
      ],
      mine: 'I developed the AI models and deployed them to the cloud.',
      steps: [
        ['Follow the movement', 'MediaPipe places a skeleton on the body, and its points show what the person is doing.', 'MediaPipe', 'person', 'Activity recognised', 'ai'],
        ['Detect a fall', 'When the person falls, the caregiver receives an alert immediately.', 'Alert to the caregiver', 'fall', 'Fall detected', 'ai'],
        ['Read the vital signs', 'The watch measures heart rate, blood oxygen and temperature in real time.', 'Smart watch', 'watch', 'Readings received'],
        ['Classify the condition', 'A machine learning model recognises the first signs of risk, before the condition becomes critical.', 'Machine learning', 'pulse', 'Early warning sent', 'ai'],
        ['Deploy the models', 'Each model is packaged as a Docker image and runs as a container on Azure.', 'FastAPI, Docker, Azure', 'cloud', 'Services running']
      ],
      detailsTitle: 'How it works',
      details: [
        ['Movement', 'MediaPipe locates 33 points on the body. The model uses them to tell whether the person is sitting, standing, walking or falling.'],
        ['Vital signs', 'Each reading is classified as normal, discomfort or critical, in real time.'],
        ['Alerts', 'A fall or an early sign of risk is sent to the caregiver.'],
        ['Deployment', 'Every model has a FastAPI service. The service and its libraries are built into a Docker image, which runs in the same way on any machine.']
      ],
      stack: ['MediaPipe', 'TensorFlow', 'scikit-learn', 'FastAPI', 'Docker', 'Azure']
    }
  ],

  /* Two more boards that work like a project. A step: title, sentence, names under the title, icon, result, colour, and the small word above the title. */
  technologies: {
    id: 'technologies',
    title: 'Technologies',
    line: 'The languages, libraries and platforms behind my work.',
    steps: [
      ['Programming', 'Python is my main language, for AI as well as desktop software. Git keeps the history of every project.', ['Python', 'C#', 'Java', 'Dart', 'Git', 'GitHub'], 'code', 'Code versioned', 'start', ''],
      ['Machine learning', 'Models are trained, compared and evaluated before they are used in an application.', ['TensorFlow', 'Keras', 'PyTorch', 'scikit-learn', 'XGBoost', 'MLflow'], 'chart', 'Model trained', 'ai', ''],
      ['Computer vision', 'Objects, body movement and text are recognised in photographs and live video.', ['OpenCV', 'YOLO', 'MediaPipe', 'EasyOCR', 'OpenVINO', 'Roboflow', 'CVAT'], 'scan', 'Objects detected', 'ai', ''],
      ['Agentic AI', 'An agent combines a language model, a memory and tools to complete a task by itself.', ['n8n', 'AI agents', 'Gemini', 'Ollama', 'Hugging Face'], 'models', 'Task completed', 'ai', ''],
      ['Data analysis', 'Data is cleaned, explored and visualised before a model is trained.', ['NumPy', 'pandas', 'SciPy', 'Matplotlib', 'Plotly', 'MySQL', 'Power BI'], 'bars', 'Data explored', '', ''],
      ['Software and deployment', 'The result is delivered as a desktop application, or as a service in the cloud.', ['PyQt', 'PySide', 'FastAPI', 'Flutter', 'Docker', 'Azure'], 'cloud', 'Application delivered', '', '']
    ]
  },
  training: {
    id: 'training',
    title: 'Courses and competitions',
    line: 'Learning beyond the degree.',
    steps: [
      ['ITI', 'Python, data exploration, machine learning, and deep learning for computer vision. A programme of the Ministry of Communications and Information Technology.', 'Machine Learning track', 'cap', 'Information Technology Institute', 'ai', 'Course'],
      ['DEPI', 'Classification, regression and data visualisation with <span>scikit-learn</span>. A programme of the Ministry of Communications and Information Technology.', 'Microsoft Machine Learning track', 'cap', 'Digital Egypt Pioneers Initiative', 'ai', 'Course'],
      ['ITC-Egypt 2025', 'I took part in the competition, which was held at the Egyptian Military Academy.', 'Egyptian Military Academy', 'medal', 'Competition participant', 'start', 'Competition']
    ]
  }
};
