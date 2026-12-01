export interface Hackathon {
    id: string;
    title: string;
    description: string;
    status: "upcoming" | "completed";
    featured: boolean;
}
