import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { username, service_id, quantity } = body;

    console.log('Adding to cart:', { username, service_id, quantity });

    // Find user
    const user = await prisma.user.findUnique({
      where: { username }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Check if service exists
    const service = await prisma.service.findUnique({
      where: { id: service_id }
    });

    if (!service) {
      return NextResponse.json({ error: 'Service not found' }, { status: 404 });
    }

    // Check if item already in cart using the unique constraint
    const existingCartItem = await prisma.cart.findUnique({
      where: {
        userId_serviceId: {
          userId: user.id,
          serviceId: service_id
        }
      },
      include: { service: true }
    });

    let cartItem;
    if (existingCartItem) {
      // Update quantity if already exists
      cartItem = await prisma.cart.update({
        where: { 
          userId_serviceId: {
            userId: user.id,
            serviceId: service_id
          }
        },
        data: { quantity: existingCartItem.quantity + (quantity || 1) },
        include: { service: true }
      });
    } else {
      // Create new cart item
      cartItem = await prisma.cart.create({
        data: {
          userId: user.id,
          serviceId: service_id,
          quantity: quantity || 1
        },
        include: { service: true }
      });
    }

    return NextResponse.json({
      id: cartItem.id,
      quantity: cartItem.quantity,
      service: {
        id: cartItem.service.id,
        name: cartItem.service.name,
        price: cartItem.service.price
      }
    });
  } catch (error) {
    console.error('Cart error:', error);
    return NextResponse.json(
      { error: 'Failed to add to cart' },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const username = searchParams.get('username');
    
    if (!username) {
      return NextResponse.json({ error: 'Username required' }, { status: 400 });
    }

    // Find user and their cart
    const user = await prisma.user.findUnique({
      where: { username },
      include: {
        carts: {
          include: { service: true },
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Transform data to match frontend format
    const cartItems = user.carts.map(item => ({
      id: item.id,
      quantity: item.quantity,
      service: {
        id: item.service.id,
        name: item.service.name,
        price: item.service.price
      }
    }));

    return NextResponse.json(cartItems);
  } catch (error) {
    console.error('Get cart error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch cart' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ error: 'Cart item ID required' }, { status: 400 });
    }

    await prisma.cart.delete({ where: { id: parseInt(id) } });
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete error:', error);
    return NextResponse.json(
      { error: 'Failed to remove from cart' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, quantity } = body;

    if (quantity < 1) {
      return NextResponse.json({ error: 'Quantity must be at least 1' }, { status: 400 });
    }

    const updatedItem = await prisma.cart.update({
      where: { id },
      data: { quantity },
      include: { service: true }
    });

    return NextResponse.json({
      id: updatedItem.id,
      quantity: updatedItem.quantity,
      service: {
        id: updatedItem.service.id,
        name: updatedItem.service.name,
        price: updatedItem.service.price
      }
    });
  } catch (error) {
    console.error('Update error:', error);
    return NextResponse.json(
      { error: 'Failed to update quantity' },
      { status: 500 }
    );
  }
}