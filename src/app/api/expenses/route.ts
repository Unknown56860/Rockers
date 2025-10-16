import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAuth } from '@/lib/auth-middleware';

// GET /api/expenses - Get all expenses for a user
export async function GET(request: Request) {
  try {
    const user = await requireAuth();
    
    const expenses = await db.expense.findMany({
      where: { userId: user.id },
      include: {
        category: true
      },
      orderBy: {
        date: 'desc'
      }
    });

    return NextResponse.json(expenses);
  } catch (error: any) {
    if (error.message === "Authentication required") {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }
    
    console.error('Error fetching expenses:', error);
    return NextResponse.json(
      { error: 'Failed to fetch expenses' },
      { status: 500 }
    );
  }
}

// POST /api/expenses - Create a new expense
export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const { amount, description, date, categoryId, mood } = body;
    
    // For demo purposes, we'll create a category if it doesn't exist
    let categoryRecord = await db.category.findFirst({
      where: { id: categoryId }
    });
    
    // If category doesn't exist, create a temporary one
    if (!categoryRecord) {
      const budget = await db.budget.findFirst({
        where: { userId: user.id }
      });
      
      if (budget) {
        categoryRecord = await db.category.create({
          data: {
            name: categoryId,
            budgeted: 0,
            color: '#3b82f6',
            budgetId: budget.id
          }
        });
      }
    }
    
    const expense = await db.expense.create({
      data: {
        amount,
        description,
        date: new Date(date),
        mood,
        userId: user.id,
        categoryId: categoryRecord?.id || categoryId
      },
      include: {
        category: true
      }
    });

    return NextResponse.json(expense);
  } catch (error: any) {
    if (error.message === "Authentication required") {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }
    
    console.error('Error creating expense:', error);
    return NextResponse.json(
      { error: 'Failed to create expense' },
      { status: 500 }
    );
  }
}

// DELETE /api/expenses/[id] - Delete an expense
export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireAuth();
    const { id } = params;
    
    // Verify the user owns this expense
    const expense = await db.expense.findUnique({
      where: { id }
    });
    
    if (!expense || expense.userId !== user.id) {
      return NextResponse.json(
        { error: 'Expense not found or unauthorized' },
        { status: 404 }
      );
    }
    
    await db.expense.delete({
      where: { id }
    });

    return NextResponse.json({ message: 'Expense deleted successfully' });
  } catch (error: any) {
    if (error.message === "Authentication required") {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }
    
    console.error('Error deleting expense:', error);
    return NextResponse.json(
      { error: 'Failed to delete expense' },
      { status: 500 }
    );
  }
}