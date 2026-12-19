// Career City — every district and building comes from Kappa Jogarao's resume and portfolio.
// Layout grid: 4 columns (x) by 3 rows (z). Plot size 24 x 20, pitch 30 x 26.

const X = [-45, -15, 15, 45];
const Z = [-26, 0, 26];
const SIZE = [24, 20];

export const RESUME_URL = '/Jogarao_Kappa_Resume.pdf';

export const districts = [
  {
    id: 'foundations', name: 'Foundations', sub: 'Education', color: '#7aa2f7', cell: [X[0], Z[0]],
    blurb: 'Where it started — school to a Bachelor of Computer Science.',
    items: [
      { id: 'oxford', label: 'The Oxford College of Science', kind: 'hall', h: 7, title: 'Bachelor of Computer Science', meta: '2021 – 2024 · Bangalore, India', text: 'Undergraduate degree in Computer Science — the base for data structures, OOP and databases.', tags: ['CGPA 7.0 / 10.0'] },
      { id: 'sri-chaitanya', label: 'Sri Chaitanya Junior College', kind: 'stepped', h: 6, title: 'Pre-University', meta: '2019 – 2021 · Bangalore, India', text: 'Pre-University studies before the degree.', tags: ['CGPA 8.6 / 10.0'] },
      { id: 'zphs', label: 'Z.P.H.S Borubhadra', kind: 'house', h: 3.5, title: 'Primary School', meta: '2019 · Andhra Pradesh, India', text: 'Where the journey began.', tags: ['CGPA 9.5 / 10.0'] },
    ],
  },
  {
    id: 'languages', name: 'Languages Quarter', sub: 'Languages', color: '#ff9f43', cell: [X[1], Z[0]],
    blurb: 'The six languages everything else is built with. Taller towers are the strongest.',
    items: [
      { id: 'python', label: 'Python', kind: 'tower', h: 17, title: 'Python', meta: 'Core language', text: 'Backend logic, API handling, automation, plus machine-learning work with scikit-learn and TensorFlow.', tags: ['Backend', 'ML', 'Automation'] },
      { id: 'javascript', label: 'JavaScript', kind: 'tower', h: 15, title: 'JavaScript', meta: 'Core language', text: 'Modern ES6+ behind every React app and vanilla-JS project, like the e-commerce site.', tags: ['ES6+', 'DOM', 'SPAs'] },
      { id: 'react', label: 'React.js', kind: 'tower', h: 14, title: 'React.js', meta: 'Core library', text: 'Hooks, patterns and React Router for responsive single-page applications.', tags: ['Hooks', 'Router', 'SPAs'] },
      { id: 'sql', label: 'SQL', kind: 'tower', h: 12, title: 'SQL', meta: 'Core language', text: 'Joins, triggers, views, stored procedures and normalisation for reliable data.', tags: ['Joins', 'Views', 'Triggers'] },
      { id: 'html', label: 'HTML5', kind: 'tower', h: 9, title: 'HTML5', meta: 'Core language', text: 'Semantic, accessible markup as the foundation of every interface.', tags: ['Semantic', 'Accessible'] },
      { id: 'css', label: 'CSS3', kind: 'tower', h: 9, title: 'CSS3', meta: 'Core language', text: 'Responsive layouts, Grid and Flexbox, and considered animation.', tags: ['Grid', 'Responsive'] },
    ],
  },
  {
    id: 'frontend', name: 'Frontend & GUI', sub: 'Frontend', color: '#ff6b6b', cell: [X[2], Z[0]],
    blurb: 'Interfaces for the browser and the desktop.',
    items: [
      { id: 'react-ui', label: 'React.js', kind: 'stepped', h: 11, title: 'React.js', meta: 'Hooks · Patterns · React Router', text: 'Component-driven interfaces with clean state management and routing.', tags: ['Hooks', 'Patterns', 'React Router'] },
      { id: 'spa', label: 'Single-Page Apps', kind: 'stepped', h: 9, title: 'Single-Page Applications', meta: 'Architecture', text: 'Building and deploying responsive SPAs with React, Git/GitHub and Netlify/Vercel.', tags: ['SPA', 'Deploy'] },
      { id: 'responsive', label: 'Responsive UI', kind: 'stepped', h: 8, title: 'Responsive UI Design', meta: 'Craft', text: 'User-friendly interfaces that work across every screen size.', tags: ['Mobile-first', 'UX'] },
      { id: 'pyside', label: 'PySide6', kind: 'stepped', h: 7, title: 'PySide6', meta: 'GUI application development', text: 'Desktop GUI applications built with Python.', tags: ['Python', 'Desktop'] },
      { id: 'streamlit', label: 'Streamlit', kind: 'stepped', h: 6, title: 'Streamlit', meta: 'Data apps', text: 'Quick interactive data apps in pure Python.', tags: ['Python', 'Data apps'] },
    ],
  },
  {
    id: 'data', name: 'Data Engineering', sub: 'Data', color: '#a78bfa', cell: [X[3], Z[0]],
    blurb: 'From raw data to charts and statistical insight.',
    items: [
      { id: 'pandas', label: 'Pandas', kind: 'bars', h: 10, title: 'Pandas', meta: 'Data wrangling', text: 'Cleaning, transforming and analysing tabular data.', tags: ['DataFrames'] },
      { id: 'numpy', label: 'NumPy', kind: 'bars', h: 9, title: 'NumPy', meta: 'Numerical computing', text: 'Fast array maths underpinning the data stack.', tags: ['Arrays'] },
      { id: 'matplotlib', label: 'Matplotlib', kind: 'bars', h: 8, title: 'Matplotlib', meta: 'Visualisation', text: 'Charts and plots for exploring data.', tags: ['Charts'] },
      { id: 'seaborn', label: 'Seaborn', kind: 'bars', h: 8, title: 'Seaborn', meta: 'Statistical visualisation', text: 'Statistical graphics on top of Matplotlib.', tags: ['Statistics'] },
      { id: 'powerbi', label: 'Power BI', kind: 'bars', h: 9, title: 'Power BI', meta: 'Business intelligence', text: 'Dashboards and reports from analysed data.', tags: ['Dashboards'] },
      { id: 'stats', label: 'Statistical Analysis', kind: 'bars', h: 7, title: 'Statistical Analysis', meta: 'Method', text: 'Evidence-based decisions backed by statistics.', tags: ['Analysis'] },
    ],
  },
  {
    id: 'career', name: 'Career Avenue', sub: 'Experience', color: '#fcd34d', cell: [X[0], Z[1]],
    blurb: 'Roles and training, newest first.',
    items: [
      { id: 'sepnoty', label: 'Sepnoty Technologies', kind: 'tower', h: 13, title: 'Web Developer Intern', meta: 'Sep 2025 – Present · Bangalore, India', text: 'Built responsive React.js landing-page components with CSS Grid, improving mobile usability by 25%. Integrated RESTful APIs with senior developers and fixed cross-browser issues, cutting frontend bug reports by 30%.', tags: ['React.js', 'CSS Grid', 'REST APIs'] },
      { id: 'besant', label: 'Besant Technologies', kind: 'tower', h: 11, title: 'Python Full Stack Development', meta: 'Feb 2025 – Aug 2025 · Bangalore, India', text: 'Frontend with HTML5, CSS3, JavaScript and React.js; Python and SQL for backend logic, APIs and databases; Git/GitHub with Netlify/Vercel deployment.', tags: ['Python', 'SQL', 'React.js', 'Git'] },
      { id: 'prinston', label: 'Prinston Smart Engineers', kind: 'tower', h: 8, title: 'Machine Learning with Python & Web Development', meta: 'Apr 2024 – May 2024 · Bangalore, India', text: 'Hands-on supervised, unsupervised and reinforcement learning with Python. Built and tested predictive models on real datasets with scikit-learn and TensorFlow, alongside HTML, CSS, JS and React.js.', tags: ['scikit-learn', 'TensorFlow', 'React.js'] },
    ],
  },
  {
    id: 'hall', name: 'Town Hall', sub: 'Summary', color: '#f5f5f0', cell: [X[1], Z[1]],
    blurb: 'The summary of it all.',
    items: [
      { id: 'hq', label: 'Kappa Jogarao HQ', kind: 'dome', h: 10, title: 'Kappa Jogarao', meta: 'Python Full Stack Developer · Bangalore', text: 'Strong in HTML5, CSS3, JavaScript, React.js, Python and SQL, specialising in user-friendly interfaces. Builds and deploys responsive single-page apps with React, Git/GitHub and Netlify/Vercel, backed by hands-on machine learning with scikit-learn and TensorFlow. Passionate about clean code, modern web practice and teamwork.', tags: ['Full Stack', 'Python', 'React'] },
      { id: 'resume', label: 'Résumé', kind: 'kiosk', h: 5, title: 'Download the résumé', meta: 'PDF · 1 page', text: 'The full résumé, with skills, experience, projects and education.', tags: ['PDF'], url: RESUME_URL, cta: 'Download résumé ↓' },
    ],
  },
  {
    id: 'cs', name: 'CS Fundamentals', sub: 'Fundamentals', color: '#f9a8d4', cell: [X[2], Z[1]],
    blurb: 'The bedrock under every framework.',
    items: [
      { id: 'dsa', label: 'Data Structures & Algorithms', kind: 'drumstack', h: 9, title: 'Data Structures & Algorithms', meta: 'CS fundamental', text: 'The foundation for efficient, scalable code.', tags: ['DSA'] },
      { id: 'oop', label: 'OOP', kind: 'hall', h: 7, title: 'Object-Oriented Programming', meta: 'CS fundamental', text: 'Structuring code around clear, reusable abstractions.', tags: ['OOP'] },
      { id: 'dbms', label: 'DBMS', kind: 'drum', h: 8, title: 'Database Management Systems', meta: 'CS fundamental', text: 'How databases store, index and protect data.', tags: ['DBMS'] },
    ],
  },
  {
    id: 'projects', name: 'Project Plaza', sub: 'Projects', color: '#e879f9', cell: [X[3], Z[1]],
    blurb: 'Live projects — click a screen, then open it.',
    items: [
      { id: 'p-nivox', label: 'nivoxAI LMS', kind: 'screen', h: 6, title: 'nivoxAI LMS Platform', meta: 'React.js', text: 'Full-featured LMS with user authentication, course modules and progress tracking, deployed on Netlify.', tags: ['React.js', 'Auth', 'Netlify'], url: 'https://nivoxai-joga.netlify.app', cta: 'Open live project ↗' },
      { id: 'p-lms', label: 'LMS', kind: 'screen', h: 6, title: 'Learning Management System', meta: 'React.js', text: 'Modular LMS UI with dynamic routing, state management and a fully responsive design.', tags: ['React.js', 'Routing'], url: 'https://lms-website-joga.netlify.app', cta: 'Open live project ↗' },
      { id: 'p-movie', label: 'Movie Website', kind: 'screen', h: 6, title: 'Movie Website', meta: 'React.js · TMDB API', text: 'Movie browser powered by the TMDB API with infinite scroll, filters and custom ratings.', tags: ['React.js', 'TMDB API'], url: 'https://movie-website-joga.netlify.app', cta: 'Open live project ↗' },
      { id: 'p-calc', label: 'Calculator', kind: 'screen', h: 6, title: 'Calculator', meta: 'React.js', text: 'Scientific calculator with keyboard input, React state and friendly error handling.', tags: ['React.js'], url: 'https://calculator-jogarao.netlify.app', cta: 'Open live project ↗' },
      { id: 'p-portfolio', label: 'Portfolio', kind: 'screen', h: 6, title: 'Portfolio', meta: 'HTML · CSS', text: 'Personal portfolio with animated sections and project galleries.', tags: ['HTML', 'CSS'], url: 'https://admirable-haupia-4617e3.netlify.app', cta: 'Open live project ↗' },
      { id: 'p-shop', label: 'E-Commerce', kind: 'screen', h: 6, title: 'E-Commerce Website', meta: 'HTML · CSS · JavaScript', text: 'Mock store with a filterable catalogue, shopping cart and vanilla-JS interactions.', tags: ['HTML', 'CSS', 'JavaScript'], url: 'https://e-commerse-joga.netlify.app', cta: 'Open live project ↗' },
      { id: 'p-scrum', label: 'Scrum & Agile Guide', kind: 'screen', h: 6, title: 'Scrum and Agile Guide', meta: 'Web project', text: 'Interactive guide to Scrum ceremonies and Agile practice.', tags: ['Web', 'Agile'], url: 'https://scrum-agile-project.netlify.app', cta: 'Open live project ↗' },
    ],
  },
  {
    id: 'contact', name: 'Contact Quarter', sub: 'Contact', color: '#38bdf8', cell: [X[0], Z[2]],
    blurb: 'Say hello.',
    items: [
      { id: 'c-mail', label: 'Email', kind: 'beacon', h: 9, title: 'Email', meta: 'mjogarao21@gmail.com', text: 'The fastest way to reach me.', tags: [], url: 'mailto:mjogarao21@gmail.com', cta: 'Write an email ↗' },
      { id: 'c-phone', label: 'Phone', kind: 'beacon', h: 7, title: 'Phone', meta: '+91 91006 22933', text: 'Available in India Standard Time.', tags: [], url: 'tel:+919100622933', cta: 'Call ↗' },
      { id: 'c-linkedin', label: 'LinkedIn', kind: 'beacon', h: 8, title: 'LinkedIn', meta: 'linkedin.com/in/shiva-jogarao', text: 'Professional profile.', tags: [], url: 'https://linkedin.com/in/shiva-jogarao', cta: 'Open LinkedIn ↗' },
      { id: 'c-github', label: 'GitHub', kind: 'beacon', h: 8, title: 'GitHub', meta: 'github.com/Jogarao21', text: 'Source code and projects.', tags: [], url: 'https://github.com/Jogarao21', cta: 'Open GitHub ↗' },
    ],
  },
  {
    id: 'web', name: 'Web, APIs & MLOps', sub: 'Backend', color: '#22d3ee', cell: [X[1], Z[2]],
    blurb: 'Services, APIs and the pipelines that ship them.',
    items: [
      { id: 'fastapi', label: 'FastAPI', kind: 'container', h: 8, title: 'FastAPI', meta: 'Python web framework', text: 'High-performance Python APIs.', tags: ['Python', 'REST'] },
      { id: 'flask', label: 'Flask', kind: 'container', h: 7, title: 'Flask', meta: 'Python web framework', text: 'Lightweight Python web services.', tags: ['Python'] },
      { id: 'django', label: 'Django', kind: 'container', h: 9, title: 'Django', meta: 'Python web framework', text: 'Full-stack Python web applications.', tags: ['Python', 'ORM'] },
      { id: 'rest', label: 'REST API Design', kind: 'container', h: 6, title: 'REST API Design', meta: 'Architecture', text: 'Clean, predictable HTTP APIs that frontends can rely on.', tags: ['HTTP', 'JSON'] },
      { id: 'docker', label: 'Docker', kind: 'container', h: 8, title: 'Docker', meta: 'Containers', text: 'Reproducible environments and packaged deployments.', tags: ['Containers'] },
      { id: 'gitlab-ci', label: 'GitLab CI/CD', kind: 'ring', h: 7, title: 'GitLab CI/CD', meta: 'Pipelines', text: 'Automated build, test and deploy pipelines.', tags: ['CI/CD'] },
    ],
  },
  {
    id: 'databases', name: 'Databases', sub: 'Databases', color: '#34d399', cell: [X[2], Z[2]],
    blurb: 'Joins, triggers, views, stored procedures and normalisation.',
    items: [
      { id: 'mysql', label: 'MySQL', kind: 'drum', h: 9, title: 'MySQL', meta: 'Relational database', text: 'Normalised schemas, joins and query optimisation.', tags: ['SQL'] },
      { id: 'postgres', label: 'PostgreSQL', kind: 'drum', h: 11, title: 'PostgreSQL', meta: 'Relational database', text: 'Robust relational data with views, triggers and stored procedures.', tags: ['SQL'] },
      { id: 'sqlite', label: 'SQLite', kind: 'drum', h: 6, title: 'SQLite', meta: 'Embedded database', text: 'Lightweight local storage for apps and prototypes.', tags: ['SQL'] },
      { id: 'mongo', label: 'MongoDB', kind: 'drum', h: 8, title: 'MongoDB', meta: 'Document database', text: 'Flexible document storage for JSON-shaped data.', tags: ['NoSQL'] },
    ],
  },
  {
    id: 'cloud', name: 'Cloud & Dev Tools', sub: 'Tooling', color: '#94a3b8', cell: [X[3], Z[2]],
    blurb: 'Where code is written, versioned and deployed.',
    items: [
      { id: 'azure-ml', label: 'Azure ML', kind: 'stepped', h: 9, title: 'Azure ML', meta: 'Cloud machine learning', text: 'Machine-learning workflows on Azure.', tags: ['Azure'] },
      { id: 'databricks', label: 'Azure Databricks', kind: 'stepped', h: 8, title: 'Azure Databricks', meta: 'Cloud data platform', text: 'Large-scale data processing on Azure.', tags: ['Azure'] },
      { id: 'github', label: 'Git / GitHub', kind: 'stepped', h: 8, title: 'Git / GitHub', meta: 'Version control', text: 'Branching, pull requests and collaboration.', tags: ['Git'] },
      { id: 'gitlab', label: 'GitLab', kind: 'stepped', h: 6, title: 'GitLab', meta: 'Version control & CI', text: 'Repositories and CI/CD pipelines.', tags: ['Git', 'CI/CD'] },
      { id: 'vscode', label: 'VS Code', kind: 'stepped', h: 6, title: 'VS Code', meta: 'Editor', text: 'Daily-driver editor.', tags: ['Tooling'] },
      { id: 'colab', label: 'Google Colab', kind: 'stepped', h: 5, title: 'Google Colab', meta: 'Notebooks', text: 'Notebook experiments for ML and data work.', tags: ['Notebooks'] },
      { id: 'netlify', label: 'Netlify', kind: 'stepped', h: 7, title: 'Netlify', meta: 'Hosting', text: 'Where most of the live projects are deployed.', tags: ['Deploy'] },
      { id: 'vercel', label: 'Vercel', kind: 'stepped', h: 7, title: 'Vercel', meta: 'Hosting', text: 'Fast frontend deployments.', tags: ['Deploy'] },
    ],
  },
];

export const SIZE_DEFAULT = SIZE;

// "feeds into" streams — animated particles travel along each one
export const links = [
  ['foundations', 'languages'], ['cs', 'languages'], ['languages', 'frontend'], ['languages', 'web'],
  ['languages', 'data'], ['data', 'web'], ['web', 'databases'], ['web', 'cloud'], ['frontend', 'projects'],
  ['cloud', 'projects'], ['databases', 'projects'], ['career', 'hall'], ['projects', 'hall'], ['hall', 'contact'],
];

export const tour = [
  { id: 'overview', title: 'Welcome to Career City', text: 'Every district is a part of my journey as a Python Full Stack Developer. Every building is something I know, studied or shipped. The glowing streams show how one thing feeds the next.' },
  { id: 'foundations', title: 'Foundations', text: 'It starts here: school, a Pre-University course, then a Bachelor of Computer Science at The Oxford College of Science (2021–2024).' },
  { id: 'cs', title: 'CS Fundamentals', text: 'Data structures and algorithms, object-oriented programming and database systems — the bedrock under every framework.' },
  { id: 'languages', title: 'Languages Quarter', text: 'Python, JavaScript, React, SQL, HTML and CSS. The tallest towers are the languages I lean on most.' },
  { id: 'frontend', title: 'Frontend & GUI', text: 'React with Hooks and Router, single-page apps and responsive design — plus desktop GUIs with PySide6 and quick data apps with Streamlit.' },
  { id: 'data', title: 'Data Engineering', text: 'Pandas, NumPy, Matplotlib, Seaborn and Power BI turn raw data into insight, backed by statistical analysis.' },
  { id: 'web', title: 'Web, APIs & MLOps', text: 'FastAPI, Flask and Django for services, REST design, Docker containers and GitLab CI/CD pipelines to ship them.' },
  { id: 'databases', title: 'Databases', text: 'MySQL, PostgreSQL, SQLite and MongoDB — joins, triggers, views, stored procedures and normalisation.' },
  { id: 'cloud', title: 'Cloud & Dev Tools', text: 'Azure ML and Databricks, Git/GitHub and GitLab, with Netlify and Vercel for deployment.' },
  { id: 'career', title: 'Career Avenue', text: 'A web developer internship at Sepnoty, full-stack training at Besant, and machine-learning training at Prinston Smart Engineers.' },
  { id: 'projects', title: 'Project Plaza', text: 'Seven live projects, from LMS platforms to a movie browser and an e-commerce store. Click any screen to open it.' },
  { id: 'hall', title: 'Town Hall', text: 'The summary of it all — and a kiosk where you can download the full résumé. Then head to the Contact Quarter and say hello.' },
];
