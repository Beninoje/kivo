export const createUser = async ({ firstName, lastName, email, clerkId }: { firstName: string; lastName: string; email: string; clerkId: string }) => {
    try {
        const res = await fetch(`/api/auth/signup`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ firstName, lastName, email, clerkId })
        })
        if (!res.ok) {
            throw new Error('Failed to create user')
        }
        return await res.json()
    } catch (error) {
        console.error('Error creating user:', error)
        throw error
    }
}