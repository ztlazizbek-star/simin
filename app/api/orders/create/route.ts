import { type NextRequest, NextResponse } from "next/server"
import mysql from "mysql2/promise"
import { normalizePhoneNumber, validatePhoneNumber } from "@/lib/utils"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { user_phone, items, total_price, order_type, payment_type, delivery_address, comment } = body

    // Validate required fields
    if (!user_phone || !items || total_price === undefined) {
      return NextResponse.json({ success: false, error: "Отсутствуют обязательные поля" }, { status: 400 })
    }

    // Normalize and validate phone number
    const normalizedPhone = normalizePhoneNumber(user_phone)
    if (!validatePhoneNumber(normalizedPhone)) {
      return NextResponse.json({ success: false, error: "Некорректный номер телефона" }, { status: 400 })
    }

    // Validate items array
    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ success: false, error: "Корзина пуста" }, { status: 400 })
    }

    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      port: Number(process.env.DB_PORT) || 3306,
    })

    const [result] = await connection.execute(
      `INSERT INTO orders (user_phone, items, total_price, order_type, payment_type, delivery_address, comment, status, created_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', NOW())`,
      [normalizedPhone, JSON.stringify(items), total_price, order_type, payment_type, delivery_address || "", comment || ""],
    )

    await connection.end()

    return NextResponse.json({ success: true, orderId: (result as any).insertId })
  } catch (error) {
    console.error("[v0] Error creating order:", error)
    // Handle JSON parsing errors
    if (error instanceof SyntaxError) {
      return NextResponse.json({ success: false, error: "Ошибка обработки данных" }, { status: 400 })
    }
    return NextResponse.json({ success: false, error: "Failed to create order" }, { status: 500 })
  }
}
