// The résumé. /cv renders this; the Print button there makes the PDF.
export const CV = {
  summary:
    'Computer engineering student at the University of Alberta, building with AI tools and learning to build by hand. Currently a junior curriculum developer at the university, working on AI-assisted software for teaching and assessment.',
  experience: [
    {
      title: 'Junior Curriculum Developer (Co-op)',
      when: 'Sep 2026 to present',
      org: 'University of Alberta, Department of Mechanical Engineering · Edmonton, AB',
      points: [
        'Develop AI-assisted web tools that help instructors build rubrics, assess students’ reasoning and give written feedback.',
        'Develop an interactive website on how engineering is taught and assessed.',
        'Built features for the department’s 2026 Open House web app: map routing, the schedule, a searchable FAQ and passport stickers.',
        'Wrote setup and handover guides so the next co-op team can take over the projects.',
      ],
    },
    {
      title: 'Marketing Intern',
      when: 'Jun 2025 to Aug 2025',
      org: 'Overhill Games · Edmonton, AB',
      points: [
        'Built and ran social media campaigns that reached 100K+ views on Instagram.',
        'Launched a crowdfunding campaign that reached 300+ wishlists, and grew the community by 500+ followers across platforms.',
        'Made graphics and short-form video with the development team so the message matched the product.',
      ],
    },
  ],
  projects: [
    { title: 'Aperis', when: 'Apr 2026 to present', text: 'Dating app where you get to know someone before you see them. An iOS version is built, with a new web-first version in research. React Native, FastAPI, Firestore. Built with AI.' },
    { title: 'Cadence', when: '2026', text: 'Free content scheduler for many accounts. React, FastAPI, OAuth, a Tauri desktop build and a background publishing worker. Built with AI.' },
    { title: 'Reflct', when: '2026', text: 'Journal with a memory layer that carries context across entries. React, FastAPI, Claude API. Built with AI.' },
    { title: 'Tic-tac-toe agent', when: 'Jan to Feb 2026', text: 'Custom Gymnasium environment and a MaskablePPO agent, trained through 100,000 timesteps of self-play to a 100% win rate. React on Vercel, FastAPI on Render. Built with AI.' },
    { title: 'Athenyx', when: 'Jul 2025 to Jan 2026', text: 'Study platform with automatic flashcards, calendar-synced to-dos and an AI assistant, plus a BERT model fine-tuned to read course outlines. Next.js, React, Firebase. Built with AI.' },
    { title: 'FEPS', when: 'Jan to Mar 2024', text: 'Two assistive accessories for people with limited hand mobility (first-year engineering design project).' },
  ],
  skills: [
    ['Languages', 'Python, JavaScript, HTML/CSS, SQL'],
    ['AI', 'Claude API, PyTorch, BERT fine-tuning (NER), scikit-learn, Stable-Baselines3'],
    ['Product', 'React Native, Expo, React, Next.js, TypeScript, FastAPI, Firebase, Tauri'],
    ['Tools & design', 'Git, EAS, Railway, Vercel, Render, Postman, Figma, Illustrator, Blender'],
  ],
  education: [{ title: 'University of Alberta', when: '2023 to 2028', org: 'BSc Computer Engineering, Software Option, Co-op' }],
  certificates: [
    ['CS50x', 'edX · Feb 2025'],
    ['Machine Learning A-Z', 'Udemy · May 2025'],
    ['Complete Full Stack Web Development Bootcamp', 'Udemy · Mar 2025'],
    ['AI Foundations: Thinking Machines', 'LinkedIn Learning · Dec 2024'],
    ['Introduction to Generative AI', 'Google Cloud · Dec 2024'],
  ],
  awards: [
    ['President’s International Distinction Scholarship', 'University of Alberta · Sep 2023 to present'],
    ['International Admission Scholarship', 'University of Alberta · 2023'],
    ['Academic Excellence Awards, Cambridge A/L', 'Lyceum International School · 2023'],
    ['Inter-school Team Chess: runner-up (Division A) and champion (Division B)', 'Sri Lanka · 2019 and 2018'],
    ['Sports Captain', 'Lyceum International School · 2022 to 2023'],
  ],
  languages: [
    ['Fluent', 'English'],
    ['Conversational', 'Sinhala'],
    ['Beginner', 'French, Hindi'],
  ],
};
