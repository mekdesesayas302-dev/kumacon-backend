import React, { useEffect, useState } from 'react';
import axios from 'axios';

const ProjectsList = () => {
    const [projects, setProjects] = useState([]);
    const [error, setError] = useState(null);

    // This runs automatically when the page loads
    useEffect(() => {
        const fetchProjects = async () => {
            try {
                // 1. Send request to backend
                const response = await axios.get('http://localhost:5000/api/projects');
                
                // 2. Update state with data from database
                setProjects(response.data); 
                console.log("Data loaded:", response.data);
            } catch (err) {
                console.error("Error fetching projects:", err);
                setError("Failed to load projects.");
            }
        };

        fetchProjects();
    }, []);

    if (error) return <div className="error">{error}</div>;

    return (
        <div>
            <h2>Our Projects</h2>
            <div className="project-grid">
                {projects.map((project) => (
                    <div key={project.id} className="project-card">
                        {/* Display image if it exists */}
                        {project.image_url && <img src={`http://localhost:5000${project.image_url}`} alt={project.title} />}
                        
                        <h3>{project.title}</h3>
                        <p>{project.description}</p>
                        <small>{project.category} - {project.location}</small>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ProjectsList;