import {Home} from "lucide-react";

export interface BreadcrumbItem {
    title: string;
    href?: string;
}

export interface NavSubItem {
    title: string;
    href: string;
}

export interface NavItem {
    title: string;
    href?: string;
    icon: typeof Home;
    items?: NavSubItem[];
}