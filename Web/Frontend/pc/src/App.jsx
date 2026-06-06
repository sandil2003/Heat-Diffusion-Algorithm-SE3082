import React, { useState } from 'react'
import './App.css'
import OpenmpPage from './assets/OpenMP/pages/OpenmpPage'
import MpiPage from './assets/MPI/pages/MpiPage'
import CudaPage from './assets/CUDA/pages/CudaPage'

function App() {
  const [view, setView] = useState('home')

  const technologies = [
    {
      id: 'openmp',
      name: 'OpenMP',
      tag: 'Shared Memory',
      description: 'An API that supports multi-platform shared-memory multiprocessing programming in C, C++, and Fortran on most processor architectures and operating systems.',
      isInteractive: true,
      className: 'openmp'
    },
    {
      id: 'mpi',
      name: 'MPI',
      tag: 'Message Passing',
      description: 'A standardized and portable message-passing system designed to function on parallel computing architectures, ideal for distributed-memory systems.',
      isInteractive: true,
      className: 'mpi'
    },
    {
      id: 'cuda',
      name: 'CUDA',
      tag: 'GPU Acceleration',
      description: 'A parallel computing platform and application programming interface model created by NVIDIA, allowing developers to use a CUDA-enabled GPU for general purpose processing.',
      isInteractive: true,
      className: 'cuda'
    }
  ]

  if (view === 'openmp') {
    return <OpenmpPage setView={setView} />
  }

  if (view === 'mpi') {
    return <MpiPage setView={setView} />
  }

  if (view === 'cuda') {
    return <CudaPage setView={setView} />
  }

  return (
    <div className="app-container">
      <header className="header">
        <h1>Parallel Computing</h1>
        <p>
          An overview of the fundamental models and APIs used to develop high-performance parallel applications across diverse computing architectures.
        </p>
      </header>

      <main className="cards-grid">
        {technologies.map((tech) => (
          <div key={tech.id} className={`card ${tech.className}`}>
            <div>
              <span className="card-tag">{tech.tag}</span>
              <h2 className="card-title">{tech.name}</h2>
              <p className="card-description">{tech.description}</p>
            </div>
            <div className="card-footer">
              {tech.isInteractive ? (
                <button 
                  onClick={() => setView(tech.id)} 
                  className="learn-more"
                  style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                >
                  Explore Interactive Solver <span className="arrow">→</span>
                </button>
              ) : (
                <a 
                  href={tech.link} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="learn-more"
                >
                  Learn more <span className="arrow">→</span>
                </a>
              )}
            </div>
          </div>
        ))}
      </main>
    </div>
  )
}

export default App
