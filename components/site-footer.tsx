export function SiteFooter() {
    return (
        <footer className="border-t border-border/40 bg-background/50 backdrop-blur-lg">
            <div className="container flex flex-col items-center justify-between gap-4 py-10 md:h-24 md:flex-row md:py-0">
                <div className="flex flex-col items-center gap-4 px-8 md:flex-row md:gap-2 md:px-0">
                    <p className="text-center text-sm leading-loose text-muted-foreground md:text-left">
                        Built by{" "}
                        <a
                            href="#"
                            target="_blank"
                            rel="noreferrer"
                            className="font-medium underline underline-offset-4 hover:text-primary transition-colors"
                        >
                            EventFlow
                        </a>
                        . The source code is available on{" "}
                        <a
                            href="#"
                            target="_blank"
                            rel="noreferrer"
                            className="font-medium underline underline-offset-4 hover:text-primary transition-colors"
                        >
                            GitHub
                        </a>
                        .
                    </p>
                </div>
                <div className="flex gap-4 text-sm text-muted-foreground">
                    <span className="hover:text-foreground cursor-pointer transition-colors">Privacy</span>
                    <span className="hover:text-foreground cursor-pointer transition-colors">Terms</span>
                    <span className="hover:text-foreground cursor-pointer transition-colors">Contact</span>
                </div>
            </div>
        </footer>
    )
}
