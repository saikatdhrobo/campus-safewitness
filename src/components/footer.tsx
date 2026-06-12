import { Shield } from "lucide-react"

export function Footer() {
  return (
    <footer className="border-t bg-muted/30">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Shield className="h-4 w-4" />
            <span>Campus SafeWitness &copy; {new Date().getFullYear()}</span>
          </div>
          <div className="flex gap-6 text-sm text-muted-foreground">
            <span>Privacy Protected</span>
            <span>Secure &bull; Anonymous</span>
            <span>v1.0.0</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
