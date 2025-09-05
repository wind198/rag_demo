import { Injectable } from '@nestjs/common';
import { WithLogger } from '@web_api/common/providers/WithLogger';

@Injectable()
export class AppService extends WithLogger {
  constructor() {
    super();
  }

  getHello(): string {
    return 'Hello World!';
  }
}
