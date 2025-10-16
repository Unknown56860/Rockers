import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAuth } from '@/lib/auth-middleware';

// GET /api/budgets - Get all budgets for a user
export async function GET(request: Request) {
  try {
    const user = await requireAuth();
    
    const budgets = await db.budget.findMany({
      where: { userId: user.id },
      include: {
        categories: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return NextResponse.json(budgets);
  } catch (error) {
    console.error('Error fetching budgets:', error);
    return NextResponse.json(
      { error: 'Failed to fetch budgets' },
      { status: 500 }
    );
  }
}

// POST /api/budgets - Create a new budget
export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const { name, totalAmount, period, categories } = body;
    
    const budget = await db.budget.create({
      data: {
        name,
        totalAmount,
        period,
        userId: user.id,
        categories: {
          create: categories.map((category: any) => ({
            name: category.name,
            budgeted: category.budgeted,
            color: category.color
          }))
        }
      },
      include: {
        categories: true
      }
    });

    return NextResponse.json(budget);
  } catch (error: any) {
    if (error.message === "Authentication required") {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }
    
    console.error('Error creating budget:', error);
    return NextResponse.json(
      { error: 'Failed to create budget' },
      { status: 500 }
    );
  }
}