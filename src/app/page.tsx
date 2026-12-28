import { About } from '@/components/About'
import { Contact } from '@/components/Contact'
import { Credentials } from '@/components/Credentials'
import { Experience } from '@/components/Experience'
import { Hero } from '@/components/Hero'
import { Hobbies } from '@/components/Hobbies'
import { Navbar } from '@/components/Navbar'
import { Seam } from '@/components/Seam'
import { Skills } from '@/components/Skills'
import { Projects } from '@/components/Projects'

export default function Home() {
  return (
    <>
      <header>
        <Navbar />
      </header>
      <main className="relative z-10">
        <Hero />
        <Projects />
        <Seam from="dark" />
        <div className="relative bg-canvas">
          <About />
          <Experience />
          <Skills />
          <Hobbies />
          <Credentials />
        </div>
        <Seam from="light" />
      </main>
      <footer className="relative z-10">
        <Contact />
      </footer>
    </>
  )
}
