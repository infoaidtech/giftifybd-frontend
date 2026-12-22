import templates from '@/design/v15/dashboard-templates.json'
import { redirect } from 'next/navigation'
import { admin } from '@/lib/dashboard-server'
export const runtime='nodejs'
export async function GET(request){try{await admin('/admin/users/me')}catch{redirect('/dashboard/login')}
 const locale=new URL(request.url).searchParams.get('lang')==='bn'?'bn':'en'
 const html=templates[locale]
 return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow'}})
}
