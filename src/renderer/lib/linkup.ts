// import axios from "axios"

// const BASE_URL = 'https://api-COUNTRY_CODE.libreview.io/llu'

// const getBaseUrl = (countryCode: string): string => {
//   return BASE_URL.replace('COUNTRY_CODE', countryCode)
// }

// type LoginAttemptRequest = {
//   country: string
//   username: string
//   password: string
// }

// type GetGeneralRequest = {
//   token: string
//   country: string
// }

// export async function getAuthToken(request: LoginAttemptRequest): Promise<string|null> {
//   try {
//     const response = await axios({
//       method: 'post',
//       baseURL: getBaseUrl(request.country),
//       url: '/auth/login',
//       data: {
//         email: request.username,
//         password: request.password,
//       },
//       headers: {
//         "product": "llu.android",
//         "version": "4.7",
//         "Pragma": "no-cache",
//         "Cache-Control": "no-cache",
//         "Accept-Encoding": "gzip",
//         "Connection": "keep-alive",
//       }
//     })

//     return response.data?.data?.authTicket?.token
//   } catch (error) {
//     console.log("Unable to get the token: ", error)
//   }

//   return null
// }

// export async function getCGMData(request: GetGeneralRequest): Promise<string|null> {
//   try {
//     const baseURL = getBaseUrl(request.country)
//     const headers = {
//       "product": "llu.android",
//       "version": "4.7",
//       "Pragma": "no-cache",
//       "Cache-Control": "no-cache",
//       "Accept-Encoding": "gzip",
//       "Connection": "keep-alive",
//       "Authorization": `Bearer ${request.token}`,
//     }

//     const connResponse = await axios({
//       method: 'get',
//       baseURL,
//       headers,
//       url: '/connections',
//     })

//     const patientId = connResponse.data?.data[0]?.patientId

//     if (!patientId) {
//       console.log("Unable to get the patient id")
//       return null
//     }

//     const graphResponse = await axios({
//       method: 'get',
//       baseURL,
//       headers,
//       url: `/connections/${patientId}/graph`,
//     })

//     console.log(graphResponse?.data?.data)

//     return graphResponse?.data?.data?.connection
//   } catch (error) {
//     console.log("Unable to get the token: ", error)
//   }

//   return null
// }

// export async function getConnection(request: GetGeneralRequest): Promise<string|null> {
//   try {
//     const baseURL = getBaseUrl(request.country)
//     const headers = {
//       "product": "llu.android",
//       "version": "4.7",
//       "Pragma": "no-cache",
//       "Cache-Control": "no-cache",
//       "Accept-Encoding": "gzip",
//       "Connection": "keep-alive",
//       "Authorization": `Bearer ${request.token}`,
//     }

//     const response = await axios({
//       method: 'get',
//       baseURL,
//       headers,
//       url: '/connections',
//     })

//     return response?.data?.data[0]
//   } catch (error) {
//     console.log("Unable to get the token: ", error)
//   }

//   return null
// }



import axios from "axios"

// Working API base URL - based on our test results
const BASE_URL = 'https://api.libreview.io'

type LoginAttemptRequest = {
  country: string
  username: string
  password: string
}

type GetGeneralRequest = {
  token: string
  country: string
}

// Function to get authentication token
export async function getAuthToken(request: LoginAttemptRequest): Promise<string|null> {
  try {
    console.log("Attempting login to:", `${BASE_URL}/auth/login`)
    
    const response = await axios({
      method: 'POST',
      url: `${BASE_URL}/auth/login`,
      data: {
        email: request.username,
        password: request.password,
      },
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "product": "llu.android",
        "version": "4.7.0",
      },
      timeout: 15000,
    })

    console.log("Login response status:", response.status)
    console.log("Login response structure:", JSON.stringify(response.data, null, 2))
    
    if (response.status === 200) {
      // Extract token from the correct response structure
      const token = response.data?.data?.authTicket?.token
      
      if (token) {
        console.log("✅ Token found successfully!")
        console.log("Token (first 20 chars):", token.substring(0, 20) + "...")
        return token
      }
      
      // Check for error codes even with 200 status
      if (response.data?.code === 60) {
        throw new Error("Account is temporarily locked. Please wait a few minutes.")
      }
      
      console.log("No token found in response")
      return null
    }
    
    console.log("Unexpected status code:", response.status)
    return null
    
  } catch (error: any) {
    console.error("Login error:", {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
    })
    
    // Handle specific errors
    if (error.response?.status === 429 || error.response?.data?.code === 60) {
      throw new Error("Account temporarily locked due to too many login attempts.")
    }
    
    if (error.response?.status === 401) {
      throw new Error("Invalid email or password")
    }
    
    if (error.response?.status === 404) {
      throw new Error("API endpoint not found")
    }
    
    throw new Error(error.message || "Login failed")
  }
}

// Function to get CGM data
export async function getCGMData(request: GetGeneralRequest): Promise<any|null> {
  try {
    console.log("Fetching CGM data with token...")
    
    const headers = {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "product": "llu.android",
      "version": "4.7.0",
      "Authorization": `Bearer ${request.token}`,
    }

    // First, get connections - Note: this might be at /llu/connections
    console.log("Getting connections...")
    const connResponse = await axios({
      method: 'GET',
      url: `${BASE_URL}/llu/connections`,
      headers,
      timeout: 15000,
    })

    console.log("Connections response:", JSON.stringify(connResponse.data, null, 2))
    
    if (!connResponse.data?.data || connResponse.data.data.length === 0) {
      console.log("No connections found")
      return null
    }

    const connection = connResponse.data.data[0]
    const patientId = connection.patientId
    
    console.log("Patient ID:", patientId)
    
    if (!patientId) {
      console.log("No patient ID, returning connection data")
      return connection
    }

    // Try to get graph data
    try {
      console.log("Getting graph data for patient:", patientId)
      const graphResponse = await axios({
        method: 'GET',
        url: `${BASE_URL}/llu/connections/${patientId}/graph`,
        headers,
        timeout: 15000,
      })

      console.log("Graph data response:", JSON.stringify(graphResponse.data, null, 2))
      
      // Combine connection and graph data
      const combinedData = {
        ...connection,
        graphData: graphResponse.data?.data?.graphData?.[0],
        glucoseMeasurement: graphResponse.data?.data?.graphData?.[0]?.glucoseMeasurement || connection.glucoseMeasurement,
      }
      
      return combinedData
      
    } catch (graphError: any) {
      console.log("Could not fetch graph data:", graphError.message)
      // Return just the connection data if graph fails
      return connection
    }
    
  } catch (error: any) {
    console.error("Error fetching CGM data:", {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
    })
    
    if (error.response?.status === 401) {
      throw new Error("Authentication expired. Please log in again.")
    }
    
    return null
  }
}

// Function to test if token is valid
export async function testConnection(request: GetGeneralRequest): Promise<boolean> {
  try {
    const headers = {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "product": "llu.android",
      "version": "4.7.0",
      "Authorization": `Bearer ${request.token}`,
    }

    const response = await axios({
      method: 'GET',
      url: `${BASE_URL}/llu/connections`,
      headers,
      timeout: 10000,
    })

    return response.status === 200 && response.data?.data?.length > 0
  } catch (error) {
    return false
  }
}

// Add this function to the existing linkup.ts file
export async function getConnection(request: GetGeneralRequest): Promise<any|null> {
  try {
    const headers = {
      "Content-Type": "application/json",
      "Accept": "application/json",
      "product": "llu.android",
      "version": "4.7.0",
      "Authorization": `Bearer ${request.token}`,
    }

    const response = await axios({
      method: 'GET',
      url: `${BASE_URL}/llu/connections`,
      headers,
      timeout: 10000,
    })

    return response.data?.data?.[0] || null
  } catch (error: any) {
    console.error("Error getting connection:", error.message)
    return null
  }
}