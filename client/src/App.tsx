
import { Users, Zap, Globe, Palette } from "lucide-react"
import { Link, useNavigate } from "react-router-dom"
import "./globals.css"
import { Button } from "primereact/button"
import { Card } from "primereact/card"
import "./App.css"

function App() {

  const navigate = useNavigate()
  return (
    <div className="min-h-screen bg-background">
      
      {/* Header */}
      <header className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                <Palette className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold text-foreground">CollabBoard</span>
            </div>

          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 lg:py-32">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="text-center lg:text-left">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-balance leading-tight">
                Create Together, <span className="text-primary">Anywhere</span>
              </h1>
              <p className="mt-6 text-lg sm:text-xl text-muted-foreground text-pretty max-w-2xl">
                A collective whiteboard where teams can draw, brainstorm, and collaborate in real-time. Transform your
                ideas into reality with seamless socket-powered collaboration.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Button className="text-lg px-8 py-6" onClick={() => navigate("/login")}>
                  Get Started
                </Button>
                <Button className="text-lg px-8 py-6 bg-transparent">
                  Watch Demo
                </Button>
              </div>
            </div>

            {/* Abstract Whiteboard Illustration */}
            <div className="relative">
              <div className="bg-card rounded-2xl p-8 shadow-lg border border-border">
                <div className="space-y-4">
                  {/* Sticky Notes */}
                  <div className="flex gap-3">
                    <div className="w-16 h-16 bg-yellow-200 rounded-lg shadow-sm transform rotate-2 flex items-center justify-center">
                      <div className="w-8 h-1 bg-yellow-400 rounded"></div>
                    </div>
                    <div className="w-16 h-16 bg-blue-200 rounded-lg shadow-sm transform -rotate-1 flex items-center justify-center">
                      <div className="w-6 h-6 border-2 border-blue-400 rounded-full"></div>
                    </div>
                    <div className="w-16 h-16 bg-green-200 rounded-lg shadow-sm transform rotate-1 flex items-center justify-center">
                      <div className="w-4 h-4 bg-green-400 rounded-full"></div>
                    </div>
                  </div>

                  {/* Drawing Elements */}
                  <div className="space-y-3">
                    <div className="h-2 bg-primary/20 rounded-full w-3/4"></div>
                    <div className="h-2 bg-accent/30 rounded-full w-1/2"></div>
                    <div className="h-2 bg-primary/15 rounded-full w-2/3"></div>
                  </div>

                  {/* Collaboration Indicators */}
                  <div className="flex justify-between items-center pt-4">
                    <div className="flex -space-x-2">
                      <div className="w-8 h-8 bg-primary rounded-full border-2 border-background flex items-center justify-center">
                        <Users className="w-4 h-4 text-primary-foreground" />
                      </div>
                      <div className="w-8 h-8 bg-accent rounded-full border-2 border-background"></div>
                      <div className="w-8 h-8 bg-secondary rounded-full border-2 border-background"></div>
                    </div>
                    <div className="flex items-center space-x-1">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                      <span className="text-xs text-muted-foreground">Live</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>



      {/* Features Section */}
      <section id="features" className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-balance mb-4">Everything You Need to Collaborate</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Powerful features designed to make team collaboration seamless and productive.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="p-6 text-center hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Zap className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Real-time Sync</h3>
              <p className="text-muted-foreground text-sm">
                See changes instantly as your team collaborates in real-time.
              </p>
            </Card>

            <Card className="p-6 text-center hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Team Collaboration</h3>
              <p className="text-muted-foreground text-sm">
                Invite unlimited team members to work together seamlessly.
              </p>
            </Card>

            <Card className="p-6 text-center hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Palette className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Rich Drawing Tools</h3>
              <p className="text-muted-foreground text-sm">
                Express ideas with a complete set of drawing and annotation tools.
              </p>
            </Card>

            <Card className="p-6 text-center hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Globe className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Access Anywhere</h3>
              <p className="text-muted-foreground text-sm">
                Work from any device, anywhere in the world with cloud sync.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <div className="flex items-center space-x-2 mb-4">
                <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                  <Palette className="h-5 w-5 text-primary-foreground" />
                </div>
                <span className="text-xl font-bold">CollabBoard</span>
              </div>
              <p className="text-muted-foreground max-w-md">
                The collaborative whiteboard that brings teams together, no matter where they are.
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link to="#features" className="hover:text-primary transition-colors">
                    Features
                  </Link>
                </li>
                <li>
                  <Link to="#pricing" className="hover:text-primary transition-colors">
                    Pricing
                  </Link>
                </li>
                <li>
                  <Link to="#integrations" className="hover:text-primary transition-colors">
                    Integrations
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link to="#about" className="hover:text-primary transition-colors">
                    About
                  </Link>
                </li>
                <li>
                  <Link to="#contact" className="hover:text-primary transition-colors">
                    Contact
                  </Link>
                </li>
                <li>
                  <Link to="#privacy" className="hover:text-primary transition-colors">
                    Privacy
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-border mt-8 pt-8 text-center text-sm text-muted-foreground">
            <p>&copy; 2024 CollabBoard. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}


export default App