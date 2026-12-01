"use client";

import Link from 'next/link'
import LogoIcon from 'src/assets/images/logos/logoicon.svg'
import { SidebarMenuButton } from 'src/components/ui/sidebar'

const Logo = () => {
    return (
        <Link href={'/'}>


            <SidebarMenuButton
                size="lg"
                className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
                <img src={LogoIcon.src} alt="logo" />
            </SidebarMenuButton>
        </Link>
    )
}

export default Logo
