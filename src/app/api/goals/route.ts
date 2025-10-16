import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAuth } from '@/lib/auth-middleware';

// GET /api/goals - Get all goals for a user
export async function GET(request: Request) {
  try {
    const user = await requireAuth();
    
    const goals = await db.goal.findMany({
      where: { userId: user.id },
      orderBy: {
        deadline: 'asc'
      }
    });

    return NextResponse.json(goals);
  } catch (error: any) {
    if (error.message === "Authentication required") {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }
    
    console.error('Error fetching goals:', error);
    return NextResponse.json(
      { error: 'Failed to fetch goals' },
      { status: 500 }
    );
  }
}

// POST /api/goals - Create a new goal
export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const { name, target, current, deadline } = body;
    
    const goal = await db.goal.create({
      data: {
        name,
        target,
        current: current || 0,
        deadline: new Date(deadline),
        userId: user.id
      }
    });

    return NextResponse.json(goal);
  } catch (error: any) {
    if (error.message === "Authentication required") {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }
    
    console.error('Error creating goal:', error);
    return NextResponse.json(
      { error: 'Failed to create goal' },
      { status: 500 }
    );
  }
}

// PUT /api/goals/[id] - Update a goal
export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireAuth();
    const { id } = params;
    const body = await request.json();
    const { current } = body;
    
    // Verify the user owns this goal
    const goal = await db.goal.findUnique({
      where: { id }
    });
    
    if (!goal || goal.userId !== user.id) {
      return NextResponse.json(
        { error: 'Goal not found or unauthorized' },
        { status: 404 }
      );
    }
    
    const updatedGoal = await db.goal.update({
      where: { id },
      data: { current }
    });

    return NextResponse.json(updatedGoal);
  } catch (error: any) {
    if (error.message === "Authentication required") {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }
    
    console.error('Error updating goal:', error);
    return NextResponse.json(
      { error: 'Failed to update goal' },
      { status: 500 }
    );
  }
}