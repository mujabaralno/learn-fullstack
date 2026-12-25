export type createUser = {
  email: string
  password: string
  name: string
}

export type loginUser = {
  email: string,
  password: string
}

export type User = {
  id: number
  email: string
  password: string
  name: string

}

export type Booking =  {
  userId: User
  // 
}