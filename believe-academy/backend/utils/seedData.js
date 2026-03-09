/**
 * Seed Data Script
 * Run this script to populate the database with sample data
 * Usage: node utils/seedData.js
 */

const { sequelize } = require('../config/database');
const { User, Course, Section, Lecture } = require('../models');

const seedData = async () => {
  try {
    console.log('🌱 Starting database seed...\n');

    // Sync database
    await sequelize.sync({ alter: true });
    console.log('✅ Database synced\n');

    // Create Users
    console.log('Creating users...');
    
    // Admin
    const [admin, adminCreated] = await User.findOrCreate({
      where: { email: 'admin@believeacademy.com' },
      defaults: {
        name: 'Admin',
        password: 'admin123',
        role: 'admin'
      }
    });
    console.log(adminCreated ? '  ✅ Admin created' : '  ⏭️  Admin already exists');

    // Instructors
    const instructors = [
      { name: 'John Smith', email: 'john@believeacademy.com', password: 'instructor123', role: 'instructor' },
      { name: 'Sarah Johnson', email: 'sarah@believeacademy.com', password: 'instructor123', role: 'instructor' },
      { name: 'Mike Wilson', email: 'mike@believeacademy.com', password: 'instructor123', role: 'instructor' }
    ];

    const createdInstructors = [];
    for (const instructor of instructors) {
      const [user, created] = await User.findOrCreate({
        where: { email: instructor.email },
        defaults: instructor
      });
      createdInstructors.push(user);
      console.log(created ? `  ✅ ${instructor.name} created` : `  ⏭️  ${instructor.name} already exists`);
    }

    // Students
    const students = [
      { name: 'Alice Brown', email: 'alice@example.com', password: 'student123', role: 'student' },
      { name: 'Bob Davis', email: 'bob@example.com', password: 'student123', role: 'student' },
      { name: 'Carol White', email: 'carol@example.com', password: 'student123', role: 'student' }
    ];

    for (const student of students) {
      const [user, created] = await User.findOrCreate({
        where: { email: student.email },
        defaults: student
      });
      console.log(created ? `  ✅ ${student.name} created` : `  ⏭️  ${student.name} already exists`);
    }

    console.log('\nCreating courses...');

    // Courses
    const coursesData = [
      {
        title: 'Complete Web Development Bootcamp',
        description: 'Learn HTML, CSS, JavaScript, React, Node.js and more. This comprehensive course takes you from beginner to professional web developer.',
        instructor_id: createdInstructors[0].id,
        price: 99.99,
        status: 'approved',
        sections: [
          {
            title: 'Getting Started with Web Development',
            order_index: 1,
            lectures: [
              { title: 'Introduction to the Course', content: 'Welcome to the complete web development bootcamp!', duration: 10, order_index: 1 },
              { title: 'Setting Up Your Environment', content: 'Install VS Code, Node.js, and Git', duration: 15, order_index: 2 },
              { title: 'How the Web Works', content: 'Understanding HTTP, DNS, and web browsers', duration: 20, order_index: 3 }
            ]
          },
          {
            title: 'HTML Fundamentals',
            order_index: 2,
            lectures: [
              { title: 'HTML Basics', content: 'Learn HTML tags, attributes, and document structure', duration: 25, order_index: 1 },
              { title: 'Forms and Inputs', content: 'Creating interactive forms', duration: 30, order_index: 2 },
              { title: 'Semantic HTML', content: 'Writing meaningful and accessible HTML', duration: 20, order_index: 3 }
            ]
          },
          {
            title: 'CSS Mastery',
            order_index: 3,
            lectures: [
              { title: 'CSS Selectors', content: 'Understanding selectors and specificity', duration: 25, order_index: 1 },
              { title: 'Flexbox Layout', content: 'Building flexible layouts with Flexbox', duration: 35, order_index: 2 },
              { title: 'CSS Grid', content: 'Advanced layouts with CSS Grid', duration: 40, order_index: 3 }
            ]
          }
        ]
      },
      {
        title: 'Python for Data Science',
        description: 'Master Python programming and data science libraries including NumPy, Pandas, and Matplotlib. Perfect for aspiring data scientists.',
        instructor_id: createdInstructors[1].id,
        price: 79.99,
        status: 'approved',
        sections: [
          {
            title: 'Python Basics',
            order_index: 1,
            lectures: [
              { title: 'Introduction to Python', content: 'Why Python for data science?', duration: 15, order_index: 1 },
              { title: 'Variables and Data Types', content: 'Understanding Python data types', duration: 20, order_index: 2 },
              { title: 'Control Flow', content: 'If statements, loops, and conditions', duration: 25, order_index: 3 }
            ]
          },
          {
            title: 'NumPy Fundamentals',
            order_index: 2,
            lectures: [
              { title: 'NumPy Arrays', content: 'Creating and manipulating arrays', duration: 30, order_index: 1 },
              { title: 'Array Operations', content: 'Mathematical operations on arrays', duration: 25, order_index: 2 }
            ]
          }
        ]
      },
      {
        title: 'Digital Marketing Masterclass',
        description: 'Learn SEO, social media marketing, content marketing, and PPC advertising. Build a complete digital marketing strategy from scratch.',
        instructor_id: createdInstructors[2].id,
        price: 59.99,
        status: 'approved',
        sections: [
          {
            title: 'Marketing Fundamentals',
            order_index: 1,
            lectures: [
              { title: 'What is Digital Marketing?', content: 'Overview of digital marketing channels', duration: 15, order_index: 1 },
              { title: 'Building Your Strategy', content: 'Creating a marketing plan', duration: 20, order_index: 2 }
            ]
          },
          {
            title: 'Search Engine Optimization',
            order_index: 2,
            lectures: [
              { title: 'SEO Basics', content: 'Understanding search engines', duration: 25, order_index: 1 },
              { title: 'Keyword Research', content: 'Finding the right keywords', duration: 30, order_index: 2 },
              { title: 'On-Page SEO', content: 'Optimizing your web pages', duration: 35, order_index: 3 }
            ]
          }
        ]
      },
      {
        title: 'UI/UX Design Fundamentals',
        description: 'Learn user interface and user experience design principles. Master Figma and create beautiful, user-friendly designs.',
        instructor_id: createdInstructors[0].id,
        price: 69.99,
        status: 'approved',
        sections: [
          {
            title: 'Design Principles',
            order_index: 1,
            lectures: [
              { title: 'Introduction to Design', content: 'Understanding visual design', duration: 20, order_index: 1 },
              { title: 'Color Theory', content: 'Working with colors effectively', duration: 25, order_index: 2 },
              { title: 'Typography', content: 'Choosing and pairing fonts', duration: 20, order_index: 3 }
            ]
          }
        ]
      },
      {
        title: 'Mobile App Development with React Native',
        description: 'Build cross-platform mobile apps using React Native. Create iOS and Android apps with a single codebase.',
        instructor_id: createdInstructors[1].id,
        price: 89.99,
        status: 'pending',
        sections: [
          {
            title: 'Getting Started',
            order_index: 1,
            lectures: [
              { title: 'React Native Overview', content: 'What is React Native?', duration: 15, order_index: 1 },
              { title: 'Setup Development Environment', content: 'Installing tools and dependencies', duration: 30, order_index: 2 }
            ]
          }
        ]
      },
      {
        title: 'Cloud Computing with AWS',
        description: 'Master Amazon Web Services from basics to advanced. Learn EC2, S3, Lambda, and more cloud technologies.',
        instructor_id: createdInstructors[2].id,
        price: 109.99,
        status: 'rejected',
        sections: [
          {
            title: 'AWS Fundamentals',
            order_index: 1,
            lectures: [
              { title: 'Introduction to Cloud Computing', content: 'Understanding cloud services', duration: 20, order_index: 1 },
              { title: 'AWS Console Overview', content: 'Navigating the AWS interface', duration: 15, order_index: 2 }
            ]
          }
        ]
      }
    ];

    for (const courseData of coursesData) {
      const { sections, ...courseInfo } = courseData;
      
      // Check if course exists
      const existingCourse = await Course.findOne({ where: { title: courseInfo.title } });
      
      if (existingCourse) {
        console.log(`  ⏭️  "${courseInfo.title}" already exists`);
        continue;
      }

      // Create course
      const course = await Course.create(courseInfo);
      console.log(`  ✅ "${courseInfo.title}" created`);

      // Create sections and lectures
      for (const sectionData of sections) {
        const { lectures, ...sectionInfo } = sectionData;
        
        const section = await Section.create({
          ...sectionInfo,
          course_id: course.id
        });

        for (const lectureData of lectures) {
          await Lecture.create({
            ...lectureData,
            section_id: section.id
          });
        }
      }
    }

    console.log('\n✨ Seed completed successfully!\n');
    console.log('='.repeat(50));
    console.log('Test Accounts:');
    console.log('='.repeat(50));
    console.log('Admin:      admin@believeacademy.com / admin123');
    console.log('Instructor: john@believeacademy.com / instructor123');
    console.log('Instructor: sarah@believeacademy.com / instructor123');
    console.log('Student:    alice@example.com / student123');
    console.log('Student:    bob@example.com / student123');
    console.log('='.repeat(50));

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error.message);
    console.error(error);
    process.exit(1);
  }
};

// Run seed
seedData();
