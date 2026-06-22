import { SocketStatusDebug } from "../debug/SocketStatusDebug";
import { Footer } from "./Footer"
import { Header } from "./Header"

const Layout = ({ children }: { children: React.ReactNode }) => {
    return (
        <div className="flex flex-col min-h-screen">
            <Header />
            <main className="flex-1 bg-background-base">
                {children}
            </main>
            <SocketStatusDebug />
            <Footer />
        </div>
    )
}

export default Layout;