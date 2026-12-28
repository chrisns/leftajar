// The drawings, put into the page by build.mjs as data addresses. Only the practice server hands them out.
import docAfter from '../../fixtures/pictures/doc-after.jpg';
import docComment from '../../fixtures/pictures/doc-comment.jpg';
import docQuiet from '../../fixtures/pictures/doc-quiet.jpg';
import docReply from '../../fixtures/pictures/doc-reply.jpg';
import game from '../../fixtures/pictures/game.jpg';
import volcano from '../../fixtures/pictures/volcano.jpg';
import volcanoHalf from '../../fixtures/pictures/volcano-half.jpg';
import food from './pictures/food.jpg';
import newsBetter from './pictures/news-better.jpg';
import newsLate from './pictures/news-late.jpg';
import newsNell from './pictures/news-nell.jpg';
import newsOk from './pictures/news-ok.jpg';
import newsQuiet from './pictures/news-quiet.jpg';
import newsVoted from './pictures/news-voted.jpg';
import pets from './pictures/pets.jpg';
import tables from './pictures/tables.jpg';
import videoHamster from './pictures/video-hamster.jpg';
import videoVolcano from './pictures/video-volcano.jpg';
import work from './pictures/work.jpg';
import type { DrawingName } from './days.ts';

const drawings: Record<DrawingName, string> = {
  'doc-after': docAfter, 'doc-comment': docComment, 'doc-quiet': docQuiet, 'doc-reply': docReply, game, volcano, 'volcano-half': volcanoHalf,
  food, 'news-better': newsBetter, 'news-late': newsLate, 'news-nell': newsNell, 'news-ok': newsOk, 'news-quiet': newsQuiet, 'news-voted': newsVoted,
  pets, tables, 'video-hamster': videoHamster, 'video-volcano': videoVolcano, work,
};
export function drawingBytes(name: DrawingName): string {
  const start = 'data:image/jpeg;base64,';
  if (!drawings[name].startsWith(start)) throw new Error('Not a packed picture: ' + name);
  return drawings[name].slice(start.length);
}
