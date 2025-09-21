import { api } from "./data";

// get userWhiteboards
export async function fetchWhiteboards(username: string) {
    console.log("dvd")
    const res = await fetch(`${api}/auth/profile/${username}/rooms`);

    if (!res.ok) {
        throw new Error("Failed to fetch whiteboards");
    }

    const data = await res.json()
    return data;
}

