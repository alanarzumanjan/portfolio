export const PROJECT_META = {
    "Smart Shelter IoT": {
        tags: ["ASP.NET Core", "React", "SignalR", "ESP32"],
    },
    "filenorm — File Normalizer CLI": {
        tags: ["Python", "CLI", "pytest", "GitHub Actions"],
    },
    "Pet Center": {
        dim: true,
        tags: ["ASP.NET Core", "React", "PostgreSQL", "MongoDB"],
    },
    "Carbon Dioxide Meter": {
        tags: ["ESP32", "ASP.NET Core", "React", "PostgreSQL"],
    },
    "EmptyLess": {
        tags: ["Next.js", "Leaflet", "three.js", "IoT"],
    },
    "Aquatic": {
        tags: ["JavaScript", "HTML / CSS"],
    },
    "Parking Management System": {
        tags: ["C++", "OOP", "CLI"],
    },
    "Advanced Data Structures": {
        tags: ["C++", "Data structures"],
    },
    "Portfolio": {
        tags: ["React", "ASP.NET Core", "PostgreSQL", "Docker"],
    },
};

export const projectMeta = (project) => PROJECT_META[project.title] ?? {};
