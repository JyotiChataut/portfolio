import { About } from '@/components/About'
import { Contact } from '@/components/Contact'
import { Credentials } from '@/components/Credentials'
import { Experience } from '@/components/Experience'
import { Hero } from '@/components/Hero'
import { Hobbies } from '@/components/Hobbies'
import { Navbar } from '@/components/Navbar'
import { Skills } from '@/components/Skills'
import { Work } from '@/components/Work'

export default function Home() {
  return (
    <>
      <header>
        <Navbar />
      </header>
      <main className="relative z-10">
        <Hero />
        <div className="relative bg-canvas">
          <About />
          <Experience />
          <Work />
          <Hobbies />
          <Skills />
          <Credentials />
        </div>
      </main>
      <footer>
        <Contact />
      </footer>
    </>
  )
}
