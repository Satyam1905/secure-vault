import { NextResponse, NextRequest } from 'next/server';
import dbConnect from '@/lib/db';
import Item from '@/lib/models/Item';

// GET all items for the logged-in user
export async function GET(request: NextRequest) {
  await dbConnect();
  try {
    const userId = request.headers.get('X-User-Id');
    if (!userId) {
      return NextResponse.json({ message: 'User ID not found.' }, { status: 401 });
    }

    const items = await Item.find({ userId }).sort({ createdAt: -1 });
    return NextResponse.json(items);
  } catch (error) {
    console.error('Error fetching vault items:', error);
    return NextResponse.json({ message: 'An internal server error occurred.' }, { status: 500 });
  }
}

// POST a new item
export async function POST(request: NextRequest) {
  await dbConnect();
  try {
    const userId = request.headers.get('X-User-Id');
    if (!userId) {
      return NextResponse.json({ message: 'User ID not found.' }, { status: 401 });
    }

    const body = await request.json();
    const { encryptedTitle, encryptedUsername, encryptedPassword, encryptedUrl, encryptedNotes } = body;

    const newItem = new Item({
      userId,
      ...body
    });

    await newItem.save();
    return NextResponse.json(newItem, { status: 201 });
  } catch (error) {
    console.error('Error creating vault item:', error);
    return NextResponse.json({ message: 'An internal server error occurred.' }, { status: 500 });
  }
}