const API_URL =
`${import.meta.env.VITE_API_BASE_URL}/api/appointments`;

export async function
getDashboardStats() {

    try {

        const response =
            await fetch(

                `${API_URL}/dashboard/stats`

            );

        if (!response.ok) {

            throw new Error(

                "Failed to load dashboard stats"

            );

        }

        return await response.json();

    } catch (error) {

        console.error(

            "Dashboard stats error:",
            error

        );

        return {

            totalAppointments: 0,
            bookedAppointments: 0,
            completedAppointments: 0,
            cancelledAppointments: 0

        };

    }

}

export async function
getRecentAppointments() {

    try {

        const response =
            await fetch(

                `${API_URL}/recent`

            );

        if (!response.ok) {

            throw new Error(

                "Failed to load appointments"

            );

        }

        return await response.json();

    } catch (error) {

        console.error(

            "Recent appointments error:",
            error

        );

        return [];

    }

}

export async function
getAllAppointments(){

const response =

await fetch(

`${API_URL}/all`

);

return response.json();

}

export async function
updateAppointmentStatus(

id,
status

){

const response =

await fetch(

`${API_URL}/${id}/status?status=${status}`,

{

method:"PUT"

}

);

return response.json();

}