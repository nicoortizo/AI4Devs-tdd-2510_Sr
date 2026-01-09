import { Candidate } from '../models/Candidate';
import { PrismaClient, Prisma } from '@prisma/client';

// 1. Mock PrismaClient
jest.mock('@prisma/client', () => {
    const mPrismaClient = {
        candidate: {
            create: jest.fn(),
            update: jest.fn(),
            findUnique: jest.fn(),
        },
    };
    return {
        PrismaClient: jest.fn(() => mPrismaClient),
        Prisma: {
            PrismaClientInitializationError: class extends Error {},
        }
    };
});

// 2. Helper to get the mocked instance
const prismaMock = new PrismaClient() as unknown as {
    candidate: {
        create: jest.Mock;
        update: jest.Mock;
        findUnique: jest.Mock;
    };
};

describe('Candidate Domain Model', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('save()', () => {
        it('should create a new candidate when id is not present', async () => {
            const candidateData = {
                firstName: 'John',
                lastName: 'Doe',
                email: 'john.doe@example.com',
                education: [],
                workExperience: [],
                resumes: []
            };
            const candidate = new Candidate(candidateData);

            const mockCreatedCandidate = { id: 1, ...candidateData };
            prismaMock.candidate.create.mockResolvedValue(mockCreatedCandidate);

            const result = await candidate.save();

            expect(prismaMock.candidate.create).toHaveBeenCalledWith({
                data: {
                    firstName: 'John',
                    lastName: 'Doe',
                    email: 'john.doe@example.com',
                }
            });
            expect(result).toEqual(mockCreatedCandidate);
        });

        it('should update an existing candidate when id is present', async () => {
            const candidateData = {
                id: 1,
                firstName: 'Jane',
                lastName: 'Doe',
                email: 'jane.doe@example.com',
                education: [],
                workExperience: [],
                resumes: []
            };
            const candidate = new Candidate(candidateData);

            const mockUpdatedCandidate = { ...candidateData };
            prismaMock.candidate.update.mockResolvedValue(mockUpdatedCandidate);

            const result = await candidate.save();

            expect(prismaMock.candidate.update).toHaveBeenCalledWith({
                where: { id: 1 },
                data: {
                    firstName: 'Jane',
                    lastName: 'Doe',
                    email: 'jane.doe@example.com',
                }
            });
            expect(result).toEqual(mockUpdatedCandidate);
        });

        it('should include related entities in create payload', async () => {
            const candidateData = {
                firstName: 'John',
                lastName: 'Doe',
                email: 'john@example.com',
                education: [{ institution: 'Uni', title: 'BS', startDate: new Date(), endDate: new Date() }],
                workExperience: [],
                resumes: []
            };
            // Need to fix TS error for missing properties in Education if strictly typed, 
            // but Candidate constructor handles 'data: any'
            const candidate = new Candidate(candidateData);

            prismaMock.candidate.create.mockResolvedValue({ id: 1, ...candidateData });

            await candidate.save();

            expect(prismaMock.candidate.create).toHaveBeenCalledWith(expect.objectContaining({
                data: expect.objectContaining({
                    educations: expect.objectContaining({
                        create: expect.arrayContaining([
                            expect.objectContaining({ institution: 'Uni' })
                        ])
                    })
                })
            }));
        });

        it('should throw an error if database connection fails during create', async () => {
            const candidate = new Candidate({
                firstName: 'John',
                lastName: 'Doe',
                email: 'fail@example.com'
            });

            prismaMock.candidate.create.mockRejectedValue(new Prisma.PrismaClientInitializationError('Connection invalid', '2.0.0', 'P1001'));

            await expect(candidate.save()).rejects.toThrow(/No se pudo conectar|Connection invalid/);
        });

        it('should throw "record not found" error if updating non-existent candidate', async () => {
             const candidate = new Candidate({
                id: 999,
                firstName: 'John',
                lastName: 'Doe',
                email: 'fail@example.com'
            });

            // Simulate Prisma P2025 error (Record to update not found)
            const error = new Error('Record to update not found.');
            (error as any).code = 'P2025';
            
            prismaMock.candidate.update.mockRejectedValue(error);

            await expect(candidate.save()).rejects.toThrow('No se pudo encontrar el registro del candidato');
        });
    });

    describe('findOne()', () => {
        it('should return a Candidate instance when found', async () => {
            const mockData = {
                id: 1,
                firstName: 'John',
                lastName: 'Doe',
                email: 'john@example.com',
                educations: [],
                workExperiences: [],
                resumes: []
            };
            prismaMock.candidate.findUnique.mockResolvedValue(mockData);

            const result = await Candidate.findOne(1);

            expect(prismaMock.candidate.findUnique).toHaveBeenCalledWith({ where: { id: 1 } });
            expect(result).toBeInstanceOf(Candidate);
            expect(result?.id).toBe(1);
        });

        it('should return null when not found', async () => {
            prismaMock.candidate.findUnique.mockResolvedValue(null);

            const result = await Candidate.findOne(999);

            expect(result).toBeNull();
        });
    });
});
