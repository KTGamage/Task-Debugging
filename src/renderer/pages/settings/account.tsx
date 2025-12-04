// import { useEffect, useState } from "react"
// import { useTranslation } from "react-i18next"
// import SettingsLayout from "@/layouts/settings-layout"
// import { getConnection } from "@/lib/linkup"
// import { useAuthStore } from "@/stores/auth"
// import { Input } from "@/components/ui/input"
// import { Button } from "@/components/ui/button"
// import { useClearSession } from "@/hooks/session"

// export default function SettingsAccountPage() {
//   const { clearSession } = useClearSession()
//   const { t } = useTranslation()
//   const [connection, setConnection] = useState({})
//   const token = useAuthStore((state) => state.token)
//   const country = useAuthStore((state) => state.country)
//   const accountId = useAuthStore((state) => state.accountId)

//   const getConnectionData = async () => {
//     try {
//       const data = await getConnection({
//         token: token ?? '',
//         country: country ?? '',
//         accountId: accountId ?? '',
//       });

//       if (data === null) {
//         clearSession();
//         return;
//       }

//       setConnection(data);
//     } catch (error) {
//       console.log('Unable to getConnection: ', error);
//     }
//   };

//   useEffect(() => {
//     getConnectionData()
//   }, [])

//   return (
//     <SettingsLayout>
//       <div className="grid grid-cols-2 gap-3">
//         <div>
//           <p className="text-foreground/30 text-xs mb-2">{t('First Name')}</p>
//           <Input placeholder="Name" value={connection?.firstName} />
//         </div>
//         <div>
//           <p className="text-foreground/30 text-xs mb-2">{t('Last Name')}</p>
//           <Input placeholder="Name" value={connection?.lastName} />
//         </div>
//         <div>
//           <Button onClick={clearSession} className="w-full">Logout</Button>
//         </div>
//       </div>
//     </SettingsLayout>
//   )
// }



import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import SettingsLayout from "@/layouts/settings-layout"
import { getConnection } from "@/lib/linkup"
import { useAuthStore } from "@/stores/auth"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useClearSession } from "@/hooks/session"
import { toast } from "sonner"

export default function SettingsAccountPage() {
  const { clearSession } = useClearSession()
  const { t } = useTranslation()
  const [connection, setConnection] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const token = useAuthStore((state) => state.token)
  const country = useAuthStore((state) => state.country)

  const getConnectionData = async () => {
    setIsLoading(true)
    try {
      if (!token || !country) {
        toast.error("Not authenticated")
        clearSession()
        return
      }

      const data = await getConnection({
        token: token,
        country: country,
      })

      if (data === null) {
        toast.error("Could not fetch connection data")
        return
      }

      setConnection(data)
    } catch (error) {
      console.log('Unable to getConnection: ', error)
      toast.error("Failed to fetch account data")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    getConnectionData()
  }, [])

  if (isLoading) {
    return (
      <SettingsLayout>
        <div className="flex justify-center items-center h-48">
          <p className="text-foreground/50">Loading account data...</p>
        </div>
      </SettingsLayout>
    )
  }

  return (
    <SettingsLayout>
      <div className="max-w-2xl">
        <h2 className="text-2xl font-semibold mb-6">Account Information</h2>
        
        {connection ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-foreground/60 text-sm mb-2">{t('First Name')}</p>
              <Input 
                placeholder="First Name" 
                value={connection?.firstName || ''} 
                readOnly 
                className="bg-muted"
              />
            </div>
            <div>
              <p className="text-foreground/60 text-sm mb-2">{t('Last Name')}</p>
              <Input 
                placeholder="Last Name" 
                value={connection?.lastName || ''} 
                readOnly 
                className="bg-muted"
              />
            </div>
            <div className="md:col-span-2">
              <p className="text-foreground/60 text-sm mb-2">Email</p>
              <Input 
                placeholder="Email" 
                value={connection?.email || ''} 
                readOnly 
                className="bg-muted"
              />
            </div>
            <div>
              <p className="text-foreground/60 text-sm mb-2">Patient ID</p>
              <Input 
                placeholder="Patient ID" 
                value={connection?.patientId || ''} 
                readOnly 
                className="bg-muted"
              />
            </div>
            <div>
              <p className="text-foreground/60 text-sm mb-2">Connection Status</p>
              <Input 
                placeholder="Status" 
                value={connection?.status || ''} 
                readOnly 
                className="bg-muted"
              />
            </div>
          </div>
        ) : (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <p className="text-yellow-800">
              No connection data available. This might be because:
            </p>
            <ul className="list-disc ml-5 mt-2 text-yellow-700 text-sm">
              <li>Your account has no connected devices</li>
              <li>The API returned no data</li>
              <li>Your session has expired</li>
            </ul>
          </div>
        )}

        <div className="mt-8 pt-6 border-t">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-foreground/60 mb-1">Session Status</p>
              <p className="text-sm">
                {token ? "✅ Authenticated" : "❌ Not authenticated"}
              </p>
            </div>
            <Button 
              onClick={clearSession} 
              variant="destructive"
              className="w-32"
            >
              Logout
            </Button>
          </div>
        </div>
      </div>
    </SettingsLayout>
  )
}
