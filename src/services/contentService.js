import { about, techStack, journey, principles } from "@/data/content";

export async function getAbout() { return about; }
export async function getTechStack() { return techStack; }
export async function getJourney() { return journey; }
export async function getPrinciples() { return principles; }
