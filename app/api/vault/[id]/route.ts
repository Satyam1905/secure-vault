import { NextResponse, NextRequest } from 'next/server';
import dbConnect from '@/lib/db';
import Item from '@/lib/models/Item';

// PUT (update) an item
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  await dbConnect();
  try {
    const userId = request.headers.get('X-User-Id');
    const { id } = params;

    const body = await request.json();

    const updatedItem = await Item.findOneAndUpdate(
      { _id: id, userId: userId }, // Ensure the user owns this item
      body,
      { new: true }
    );

    if (!updatedItem) {
      return NextResponse.json({ message: 'Item not found or user not authorized.' }, { status: 404 });
    }

    return NextResponse.json(updatedItem);
  } catch (error) {
    console.error('Error updating vault item:', error);
    return NextResponse.json({ message: 'An internal server error occurred.' }, { status: 500 });
  }
}

// DELETE an item
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  await dbConnect();
  try {
    const userId = request.headers.get('X-User-Id');
    const { id } = params;

    const deletedItem = await Item.findOneAndDelete({ _id: id, userId: userId });

    if (!deletedItem) {
      return NextResponse.json({ message: 'Item not found or user not authorized.' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Item deleted successfully.' });
  } catch (error) {
    console.error('Error deleting vault item:', error);
    return NextResponse.json({ message: 'An internal server error occurred.' }, { status: 500 });
  }
}