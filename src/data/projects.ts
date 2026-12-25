import type { StaticImageData } from 'next/image';
import dovet from '@/images/dovet.webp';
import jitsi from '@/images/jitsi.webp';
import DDS from '@/images/DDS.webp';
import nba from '@/images/nba.webp';
import honeypot from '@/images/honeypot.webp';
import imdb from '@/images/imdb.webp';
import house from '@/images/house.webp';
import netflix from '@/images/netflix.webp';
import verilog from '@/images/verilog.webp';
import gender from '@/images/gender.webp';
import adventure from '@/images/adventure.webp';
import tune from '@/images/tune.webp';

export interface Project {
  title: string;
  slug: string;
  /** One sentence for cards. */
  summary: string;
  description: string;
  longDescription?: string;
  problem?: string;
  approach?: string;
  challenges?: string[];
  results?: string;
  image: StaticImageData;
  githubUrl?: string;
  technologies: string[];
  category: string;
  showGithubLink: boolean;
}

export const projects: Project[] = [
  {
    title: 'Turkish Travel Website Honeypot',
    slug: 'honeypot',
    summary: 'A travel site built to study suspicious login attempts and bot activity in a controlled environment.',
    description:
      'Developed a Flask-based honeypot web application for a Turkish travel advice/news website, incorporating dynamic content delivery through RSS feeds, advanced user authentication mechanisms, and an interactive comment system.',
    longDescription: 'Built a complete honeypot infrastructure disguised as a legitimate Turkish travel advice website. The system captures and logs attacker interactions while presenting a convincing front-end with real RSS-fed content, user registration flows, and an interactive comment system that serves as a trap for automated bots and manual attackers.',
    problem: 'Organizations need to detect and study attack patterns on web applications, but setting up realistic honeypots requires significant effort to make them convincing enough to attract real threat actors.',
    approach: 'Designed a Flask-based web application with multiple attack surfaces, including authentication endpoints, comment submission forms, and admin panels, all instrumented with detailed logging. Used RSS feeds for dynamic content to make the site appear active and legitimate.',
    challenges: ['Making the honeypot convincing enough to attract real attacks', 'Implementing comprehensive logging without impacting performance', 'Securing the monitoring infrastructure from the attacks themselves'],
    results: 'Successfully deployed and captured multiple attack patterns including SQL injection attempts, credential stuffing, and XSS probes. Data used for security research and improving defensive strategies.',
    image: honeypot,
    githubUrl: 'https://github.com/mertaliclk/Turkish_Travel_Website_Honeypot',
    technologies: ['Python3', 'Flask', 'Kali Linux'],
    category: 'Web Development/Cybersecurity',
    showGithubLink: true,
  },
  {
    title: 'Gender Classification Model',
    slug: 'gender-classification',
    summary: 'A neural network that sorts photos of faces, trained and tested with TensorFlow and Keras.',
    description:
      'A deep learning model using TensorFlow and Keras to classify gender from facial images. Features include CNN architecture, real-time prediction, and robust evaluation metrics.',
    longDescription: 'Designed and trained a Convolutional Neural Network for binary gender classification from facial images. The pipeline includes data preprocessing, augmentation, model architecture design, training with early stopping, and comprehensive evaluation with confusion matrices and ROC curves.',
    problem: 'Accurate gender classification from facial images is a foundational computer vision task with applications in demographics analysis, personalized user experiences, and security systems.',
    approach: 'Built a CNN architecture with multiple convolutional blocks, batch normalization, and dropout layers. Implemented a complete training pipeline with data augmentation to improve generalization, and evaluated using precision, recall, F1-score, and AUC-ROC metrics.',
    challenges: ['Handling class imbalance in the training dataset', 'Preventing overfitting with limited data', 'Optimizing inference speed for real-time prediction'],
    results: 'Achieved high classification accuracy with robust generalization across diverse facial images. Model deployed with a simple prediction interface for real-time gender classification.',
    image: gender,
    githubUrl: 'https://github.com/mertaliclk/Gender_Detection_Model',
    technologies: ['Python', 'TensorFlow', 'Keras', 'NumPy', 'Pandas', 'Pillow', 'Matplotlib', 'Seaborn', 'scikit-learn'],
    category: 'AI & Machine Learning',
    showGithubLink: true,
  },
  {
    title: 'Adventure Game',
    slug: 'adventure-game',
    summary: 'A turn-based console game in C++ where players take on quests and roll dice for points.',
    description:
      'A turn-based simulation game in C++ demonstrating file I/O, data structures, and an interactive menu. Players are loaded from a file, assigned tasks, and roll dice to determine scores.',
    longDescription: 'A turn-based console simulation game built in C++ that demonstrates core programming concepts including file I/O, data structures (linked lists, vectors), and interactive menu design. Players are loaded from an external data file, assigned randomized quests, and roll dice to determine outcomes, showcasing OOP principles, STL usage, and modular program design.',
    problem: 'Building engaging interactive applications in C++ requires careful management of data structures, file persistence, and user interaction without the convenience of modern game engines or frameworks.',
    approach: 'Designed a modular architecture with separate classes for Player, Quest, and Game logic. Used STL containers for managing game state, implemented file I/O for saving/loading player data, and built a randomized dice-roll system for quest resolution. The interactive menu system handles all user input with validation.',
    challenges: ['Managing complex game state across multiple data structures', 'Implementing reliable file I/O for game save/load functionality', 'Designing an engaging game loop with balanced randomization'],
    results: 'Delivered a fully playable console game with persistent player data, multiple quest types, and a polished interactive menu system, demonstrating strong C++ fundamentals.',
    image: adventure,
    githubUrl: 'https://github.com/mertaliclk/Adventure_Game',
    technologies: ['C++', 'STL', 'File I/O', 'Random', 'Data Structures'],
    category: 'Software',
    showGithubLink: true,
  },
  {
    title: 'Tune-Mosaic Project',
    slug: 'tune-mosaic',
    summary: 'A listening dashboard that brings your favorite tracks from different streaming services together.',
    description:
      'Spearheaded the development of a music analysis and recommendation system that consolidates liked-song data from diverse sources. Implemented robust backend functionality for data processing and analysis.',
    longDescription: 'A cross-platform music analysis system that aggregates listening data from multiple streaming services. The React web dashboard provides analytics and visualizations, while the Swift iOS app offers a native mobile experience. Firebase serves as the real-time backend for data synchronization.',
    problem: 'Music listeners use multiple streaming platforms, making it difficult to get a unified view of their listening habits and discover patterns across services.',
    approach: 'Built a React web application and Swift iOS app that both connect to a Firebase backend. Implemented data ingestion pipelines using Postman for API testing, and created visualization components to display listening patterns, genre distributions, and recommendation scores.',
    challenges: ['Normalizing data formats across different streaming APIs', 'Real-time synchronization between web and mobile clients', 'Building an effective recommendation algorithm from heterogeneous data sources'],
    results: 'Delivered a working cross-platform system that successfully aggregates and analyzes music data from multiple sources with real-time sync between web and mobile.',
    image: tune,
    githubUrl: 'https://github.com/mertaliclk/tune-mosaic',
    technologies: ['React', 'Swift', 'Firebase', 'Postman'],
    category: 'Mobile Apps',
    showGithubLink: true,
  },
  {
    title: 'Self-Hosted Video Conferencing Tool',
    slug: 'video-conferencing',
    summary: 'A private Jitsi Meet server, tuned to run several rooms on a small machine.',
    description:
      'Developed a secure, open-source self-hosted video conferencing platform to address privacy concerns in commercial offerings. Leveraged Jitsi Meet for core functionality while implementing enhancements for scalability and memory management.',
    longDescription: 'Deployed and customized a self-hosted Jitsi Meet instance on Linux infrastructure, implementing security hardening, performance optimizations for memory-constrained environments, and scalability improvements for handling concurrent video sessions.',
    problem: 'Commercial video conferencing solutions raise privacy concerns for organizations handling sensitive data. Self-hosted alternatives exist but require significant DevOps expertise to deploy securely and performantly.',
    approach: 'Set up Jitsi Meet on a Linux server with Nginx reverse proxy, implemented SSL/TLS encryption, configured OAuth authentication, and optimized JVM settings for memory management. Added monitoring and logging for operational visibility.',
    challenges: ['Memory optimization for resource-constrained cloud instances', 'Ensuring WebRTC connectivity behind various network configurations', 'Balancing security hardening with usability'],
    results: 'Deployed a functional video conferencing platform supporting multiple concurrent rooms with end-to-end encryption, significantly reducing reliance on third-party services.',
    image: jitsi,
    githubUrl: 'https://github.com/mertaliclk/Self-Hosted-JitsiMeet',
    technologies: ['Linux', 'Jitsi Meet', 'Web Development Frameworks', 'Cloud Hosting'],
    category: 'Web Development/Cybersecurity',
    showGithubLink: true,
  },
  {
    title: 'Drowsiness Detection System Website',
    slug: 'drowsiness-detection',
    summary: 'A webcam app that alerts drivers when their eyes start to close. You can try it in your browser.',
    description:
      'Built a real-time drowsiness detection web app using Flask and JavaScript, analyzing eye-aspect-ratio metrics from a webcam feed to alert fatigued drivers with visual and audio warnings.',
    longDescription: 'A full-stack web application that uses a CNN-based model to detect driver drowsiness in real time through webcam feeds. The Flask backend processes video frames, computes eye-aspect-ratio (EAR) metrics, and triggers visual and audio alerts when fatigue is detected. Features user authentication, database initialization, and a clean dashboard interface.',
    problem: 'Drowsy driving is a leading cause of road accidents worldwide. Existing detection systems are expensive hardware solutions. A web-based approach could make drowsiness detection accessible to anyone with a webcam.',
    approach: 'Built a CNN-based Autoencoder for EAR feature extraction, experimented with multiple loss functions, and deployed the model via a Flask web application. The JavaScript frontend captures webcam frames and streams them to the backend for real-time analysis. Added user authentication and a monitoring dashboard.',
    challenges: ['Achieving low-latency inference for real-time video processing', 'Balancing model accuracy across diverse lighting conditions', 'Building a responsive web interface that works with webcam APIs across browsers'],
    results: 'Delivered a working prototype that detects drowsiness in real time with visual overlays and audio alerts, accessible through any modern web browser.',
    image: DDS,
    githubUrl: 'https://github.com/mertaliclk/Drowsiness_Detection_System_UI_Website',
    technologies: ['Python3', 'JavaScript', 'Flask', 'Wireshark'],
    category: 'AI & Machine Learning',
    showGithubLink: true,
  },
  {
    title: 'Basketball Teams and Leagues Analysis',
    slug: 'basketball-analysis',
    summary: 'NBA statistics and regression models that show how star players shape a team’s season.',
    description:
      'Examined the success of basketball teams based on the performance of star players using machine learning models and efficiency score calculations.',
    longDescription: 'A data science project that applies machine learning to NBA statistics, analyzing how individual player performance metrics correlate with team success. Features regression models, efficiency score calculations, and comprehensive data visualizations.',
    problem: 'Understanding the quantitative relationship between individual player performance and overall team success in basketball requires sophisticated statistical analysis beyond traditional box scores.',
    approach: 'Collected and preprocessed NBA team and player statistics using Pandas. Applied scikit-learn regression models to predict team performance based on player metrics. Created Seaborn and Matplotlib visualizations to communicate findings.',
    challenges: ['Feature selection from hundreds of available statistics', 'Handling multicollinearity between related performance metrics', 'Accounting for team chemistry factors not captured in individual stats'],
    results: 'Identified key individual metrics most predictive of team success and built models with strong predictive accuracy for regular season performance.',
    image: nba,
    githubUrl: 'https://github.com/mertaliclk/NBA_Teams_Stats_Analysis_Project',
    technologies: ['Python', 'sklearn', 'seaborn', 'Pandas', 'NumPy'],
    category: 'AI & Machine Learning',
    showGithubLink: true,
  },
  {
    title: 'IMDB Rating Prediction',
    slug: 'imdb-prediction',
    summary: 'Models that predict a movie’s IMDb rating from its genre, cast, director and budget.',
    description:
      'Developed machine learning models for predicting movie ratings from provided datasets.',
    longDescription: 'A machine learning project that predicts IMDB movie ratings using regression models trained on a rich feature set including genre, director, cast, budget, and release metadata. Explores feature engineering, model comparison, and evaluation metrics to find the best predictor of audience reception.',
    problem: 'Predicting how audiences will rate a movie before release is valuable for studios, distributors, and recommendation systems, but requires extracting meaningful signals from heterogeneous metadata.',
    approach: 'Performed extensive EDA and feature engineering on IMDB datasets. Trained and compared multiple regression models (Linear Regression, Random Forest, Gradient Boosting) with cross-validation. Evaluated using RMSE, MAE, and R² metrics.',
    challenges: ['Handling high-cardinality categorical features like cast and director names', 'Dealing with missing data across multiple columns', 'Avoiding data leakage from features that correlate with release timing'],
    results: 'Built a predictive pipeline that identifies the most influential factors in movie ratings and achieves competitive prediction accuracy across test sets.',
    image: imdb,
    technologies: ['Python'],
    category: 'AI & Machine Learning',
    showGithubLink: false,
  },
  {
    title: 'Digital Combination Lock',
    slug: 'digital-lock',
    summary: 'A combination lock designed as a state machine and built in Verilog.',
    description:
      'Engineered a robust digital combination lock system using Algorithmic State Machine (ASM) principles, focusing on both security and reliability. Designed and implemented controller logic to manage user input sequences.',
    longDescription: 'A hardware-level digital combination lock designed using Algorithmic State Machine (ASM) methodology and implemented in Verilog. The project involves designing the controller FSM, mapping out the circuitry pathway, and simulating the lock behavior, demonstrating expertise in digital logic design and hardware description languages.',
    problem: 'Designing secure digital lock systems at the hardware level requires precise state machine design and thorough verification to ensure the lock cannot be bypassed or stuck in invalid states.',
    approach: 'Used ASM methodology to design the finite state machine controller. Implemented the design in Verilog with a modular architecture separating the datapath and control unit. Verified correctness through simulation and formal verification using Prolog for logic validation.',
    challenges: ['Ensuring all edge cases are handled in the FSM to prevent lock bypass', 'Timing verification for reliable sequential input detection', 'Mapping the ASM chart to synthesizable Verilog code'],
    results: 'Delivered a fully functional digital combination lock with verified FSM behavior, demonstrating mastery of hardware design principles and HDL programming.',
    image: verilog,
    technologies: ['Verilog', 'Prolog'],
    category: 'Hardware',
    showGithubLink: false,
  },
  {
    title: 'Netflix Controller Project',
    slug: 'netflix-controller',
    summary: 'A C++ and Node.js app that keeps favorite and popular movies in one MySQL database.',
    description:
      'Developed a Netflix controller application that interfaces with a database to manage favorite and popular movies, allowing users to add, remove, and browse movies for easier decision-making.',
    longDescription: 'A full-stack movie management application that interfaces with a MySQL database to let users manage their favorite and popular movie lists. Built with a C++ backend and Node.js API layer, the app supports adding, removing, browsing, and searching movies, designed to simplify the overwhelming choice problem on streaming platforms.',
    problem: 'Streaming platforms present users with overwhelming catalogs. A personal controller application that connects to a curated database can help users organize, track, and decide what to watch more efficiently.',
    approach: 'Designed a relational MySQL schema for movies, user preferences, and watch history. Built a C++ core engine for data processing and a Node.js REST API for frontend communication. Implemented CRUD operations with filtering and sorting capabilities.',
    challenges: ['Designing an efficient database schema for complex movie–user relationships', 'Bridging C++ backend logic with a Node.js API layer', 'Handling concurrent database operations safely'],
    results: 'Delivered a working movie management tool with full CRUD functionality, database persistence, and an intuitive interface for browsing and organizing movie collections.',
    image: netflix,
    technologies: ['C++', 'Node.js', 'MySQL'],
    category: 'Web Development',
    showGithubLink: false,
  },
  {
    title: 'House Price Prediction',
    slug: 'house-price-prediction',
    summary: 'A neural network that estimates what a house sells for from the features of the property.',
    description:
      'Utilized Python to construct a neural network-based regressor for predicting house prices using the provided dataset.',
    longDescription: 'A machine learning project that constructs a neural network regressor to predict house prices from a structured dataset of property features. The pipeline covers data preprocessing, feature scaling, network architecture design, hyperparameter tuning, and evaluation, demonstrating deep learning applied to real-world regression problems.',
    problem: 'Accurate house price prediction is critical for real estate markets, mortgage lending, and investment decisions. Traditional linear models often fail to capture the complex non-linear relationships between property features and market price.',
    approach: 'Built a multi-layer neural network regressor in Python using TensorFlow/Keras. Implemented data preprocessing with feature scaling and encoding, designed the network architecture with dropout and batch normalization, and tuned hyperparameters using validation set performance.',
    challenges: ['Feature engineering from raw property data with missing values', 'Preventing overfitting on a relatively small dataset', 'Choosing the right network depth and regularization strategy'],
    results: 'Achieved competitive RMSE on the test set, outperforming baseline linear regression models and demonstrating the value of neural networks for real estate price prediction.',
    image: house,
    technologies: ['Python'],
    category: 'AI & Machine Learning',
    showGithubLink: false,
  },
  {
    title: 'E-commerce Website',
    slug: 'ecommerce-website',
    summary: 'A Next.js store with a product catalog, a cart that remembers and Firebase accounts.',
    description:
      'A modern e-commerce platform built with Next.js, React, TypeScript, and Tailwind CSS. Features include Firebase integration for product and user management, persistent shopping cart, and secure authentication.',
    longDescription: 'A full-featured e-commerce platform built with Next.js and React, featuring a responsive product catalog, persistent shopping cart, user authentication via Firebase Auth, and real-time product management through Firestore. The TypeScript codebase with Tailwind CSS ensures type safety and a modern, clean UI deployed on Vercel.',
    problem: 'Small businesses need affordable, performant e-commerce solutions without the overhead of platforms like Shopify. A custom-built Next.js store provides full control over UX, performance, and costs.',
    approach: 'Built an SSR-optimized Next.js application with dynamic product pages, a Firestore-backed product catalog, Firebase Authentication for user accounts, and client-side state management for the shopping cart. Deployed on Vercel with automatic CI/CD from GitHub.',
    challenges: ['Implementing real-time cart synchronization across devices', 'Optimizing product image loading for performance', 'Building a secure checkout flow with proper auth state management'],
    results: 'Delivered a production-ready e-commerce store with sub-second page loads, real-time inventory updates, and a polished responsive design across all device sizes.',
    image: dovet,
    technologies: ['React', 'Next.js', 'Tailwind CSS', 'Vercel', 'Firebase'],
    category: 'Web Development',
    showGithubLink: false,
  },
];

export const projectCategories = [
  'AI & Machine Learning',
  'Web Development/Cybersecurity',
  'Web Development',
  'Mobile Apps',
  'Software',
  'Hardware',
];
