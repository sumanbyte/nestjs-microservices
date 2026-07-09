import { Module } from '@nestjs/common';
import { SearchController } from './search.controller';
import { SearchService } from './search.service';
import { SearchModule as SearchMicroserviceModule } from './search/search.module';

@Module({
  imports: [
    SearchMicroserviceModule
  ],
  controllers: [SearchController],
  providers: [SearchService],
})
export class SearchModule { }
