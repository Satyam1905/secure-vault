import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import User from "@/lib/models/User";
import bcrypt from "bcryptjs";

export async function POST(request: Request) {
    await dbConnect();
    try {
        const { email, password } = await request.json();

        if(!email || !password){
            return NextResponse.json({ message: 'Fill all the details' }, { status: 400 });
        }

        const existingUser = await User.findOne({ email });
        if(existingUser){
            return NextResponse.json({ message: 'User already exits' }, { status: 409 });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        await User.create({ email, passwordHash });

        return NextResponse.json({ message: 'User registered successfully'}, {status: 201});
    } catch(error) {
        return NextResponse.json({ message: 'An error occurred.', error: (error as Error).message }, { status: 500 });
    }
}