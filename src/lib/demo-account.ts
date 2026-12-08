export interface DemoProfile {
  name: string
  username: string
  email: string
  builderName: string
}

export const defaultDemoProfile: DemoProfile = {
  name: 'Marchen',
  username: 'marchen',
  email: 'marchen@example.com',
  builderName: 'Marchen',
}

export const demoEmail = defaultDemoProfile.email

export function profileInitial(name: string) {
  return Array.from(name.trim())[0]?.toLocaleUpperCase() ?? 'M'
}

export function getDemoUsage(submitted: number) {
  const limit = 100
  const remaining = Math.max(0, limit - 19 - submitted)
  return {
    limit,
    submitted,
    remaining,
    percent: Math.round((remaining / limit) * 100),
    credits: Math.max(0, 4894 - submitted * 12),
  }
}

export type DemoUsage = ReturnType<typeof getDemoUsage>
